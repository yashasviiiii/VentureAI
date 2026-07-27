"""
Analysis API routes.
POST /api/analyze       - Start a new analysis
GET  /api/analyze/{id} - Get completed analysis
GET  /api/analyze/{id}/stream - SSE stream of progress + result
"""
import asyncio
import json
import logging
import uuid
from datetime import datetime, timezone
from typing import AsyncGenerator

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sse_starlette.sse import EventSourceResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.analysis import Analysis
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse
from app.agents.graph import get_graph
from app.agents.state import AgentState

logger = logging.getLogger(__name__)
router = APIRouter()

# In-memory event queues per analysis_id (for SSE streaming)
_event_queues: dict[str, asyncio.Queue] = {}


async def run_analysis(analysis_id: str, state: AgentState, db_url: str):
    """Background task: run the agent graph and stream progress events."""
    from app.database import AsyncSessionLocal
    queue = _event_queues.get(analysis_id)

    async def push(event_type: str, **kwargs):
        if queue:
            await queue.put({"type": event_type, **kwargs})

    try:
        graph = get_graph()

        # Stream through the graph, emitting progress after each node
        final_state = None
        async for chunk in graph.astream(state, stream_mode="values"):
            final_state = chunk

            # Emit new progress events
            progress_list = chunk.get("progress", [])
            if progress_list:
                latest = progress_list[-1]
                await push(
                    "progress",
                    agent=latest.get("agent"),
                    message=latest.get("message"),
                )

        if final_state:
            # Assemble final report
            report = _assemble_report(analysis_id, final_state)

            # Persist to DB
            async with AsyncSessionLocal() as session:
                result = await session.execute(
                    select(Analysis).where(Analysis.id == analysis_id)
                )
                analysis = result.scalar_one_or_none()
                if analysis:
                    analysis.status = "complete"
                    analysis.result_json = report
                    await session.commit()

            await push("complete", data=report)
        else:
            raise Exception("Graph returned no final state")

    except Exception as e:
        logger.error(f"Analysis {analysis_id} failed: {e}", exc_info=True)
        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Analysis).where(Analysis.id == analysis_id)
            )
            analysis = result.scalar_one_or_none()
            if analysis:
                analysis.status = "error"
                analysis.error_message = str(e)
                await session.commit()
        await push("error", message=str(e))
    finally:
        # Signal stream end
        if queue:
            await queue.put(None)  # sentinel


def _assemble_report(analysis_id: str, state: AgentState) -> dict:
    """Assemble final structured report from agent state."""
    return {
        "id": analysis_id,
        "mode": state.get("mode"),
        "startup_name": state.get("startup_name") or "Unnamed Startup",
        "industry": state.get("industry"),
        "business_model": state.get("business_model"),
        "competitors": state.get("competitors"),
        "market": state.get("market"),
        "swot": state.get("swot"),
        "investor": state.get("investor"),
        "challenges": state.get("challenges"),
        "health_score": state.get("health_score"),
        "pitch_deck": state.get("pitch_deck"),
        "roadmap": state.get("roadmap"),
        "founder_feedback": state.get("founder_feedback"),
        "research_sources": state.get("research_sources"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/analyze", response_model=AnalyzeResponse)
async def start_analysis(
    request: AnalyzeRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """Start a new startup analysis. Returns an ID for streaming."""
    # Validate inputs
    if request.mode == "url" and not request.url:
        raise HTTPException(status_code=400, detail="URL is required for URL mode")
    if request.mode == "idea" and not request.idea:
        raise HTTPException(status_code=400, detail="Idea description is required for idea mode")

    # Create DB record
    analysis_id = str(uuid.uuid4())
    analysis = Analysis(
        id=analysis_id,
        mode=request.mode,
        input_url=request.url,
        input_idea=request.idea,
        startup_name=request.startup_name,
        status="running",
    )
    db.add(analysis)
    await db.commit()

    # Set up event queue for SSE
    _event_queues[analysis_id] = asyncio.Queue()

    # Build initial agent state
    initial_state: AgentState = {
        "mode": request.mode,
        "input_url": request.url,
        "input_idea": request.idea,
        "startup_name": request.startup_name,
        "crawled_content": None,
        "company_description": None,
        "industry": None,
        "business_model": None,
        "competitors": None,
        "market": None,
        "swot": None,
        "investor": None,
        "challenges": None,
        "health_score": None,
        "pitch_deck": None,
        "roadmap": None,
        "founder_feedback": None,
        "progress": [],
        "error": None,
    }

    from app.config import settings
    background_tasks.add_task(
        run_analysis, analysis_id, initial_state, settings.database_url
    )

    return AnalyzeResponse(
        id=analysis_id,
        status="running",
        message="Analysis started. Connect to the stream endpoint for live updates.",
    )


@router.get("/analyze/{analysis_id}/stream")
async def stream_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """SSE endpoint streaming progress events and the final report."""
    # Verify analysis exists
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    # If already complete, return result immediately
    if analysis.status == "complete" and analysis.result_json:
        async def immediate():
            yield {"data": json.dumps({"type": "complete", "data": analysis.result_json})}
        return EventSourceResponse(immediate())

    if analysis.status == "error":
        async def error_stream():
            yield {"data": json.dumps({"type": "error", "message": analysis.error_message})}
        return EventSourceResponse(error_stream())

    # Ensure queue exists
    if analysis_id not in _event_queues:
        _event_queues[analysis_id] = asyncio.Queue()

    async def event_generator() -> AsyncGenerator:
        queue = _event_queues[analysis_id]
        try:
            while True:
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=120.0)
                except asyncio.TimeoutError:
                    yield {"data": json.dumps({"type": "ping"})}
                    continue

                if event is None:  # sentinel
                    break

                yield {"data": json.dumps(event)}

                if event.get("type") in ("complete", "error"):
                    break
        finally:
            _event_queues.pop(analysis_id, None)

    return EventSourceResponse(event_generator())


@router.get("/analyses")
async def list_analyses(
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
):
    """Return a paginated list of past analyses (newest first)."""
    from sqlalchemy import desc

    result = await db.execute(
        select(Analysis)
        .order_by(desc(Analysis.created_at))
        .limit(limit)
        .offset(offset)
    )
    analyses = result.scalars().all()

    items = []
    for a in analyses:
        overall_score = None
        if a.result_json and isinstance(a.result_json, dict):
            hs = a.result_json.get("health_score") or {}
            overall_score = hs.get("overall_score")

        items.append({
            "id": a.id,
            "mode": a.mode,
            "startup_name": a.startup_name or a.result_json.get("startup_name") if a.result_json else a.startup_name,
            "status": a.status,
            "created_at": a.created_at.isoformat(),
            "overall_score": overall_score,
            "industry": (a.result_json or {}).get("industry", {}).get("category") if a.result_json else None,
        })

    return {"items": items, "total": len(items), "offset": offset, "limit": limit}


@router.get("/analyze/{analysis_id}")
async def get_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Get a completed analysis by ID."""
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {
        "id": analysis.id,
        "status": analysis.status,
        "mode": analysis.mode,
        "created_at": analysis.created_at.isoformat(),
        "result": analysis.result_json,
        "error": analysis.error_message,
    }
