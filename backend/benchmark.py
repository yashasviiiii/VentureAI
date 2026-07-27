"""
VentureLens AI - Resume Metrics Benchmark Script
Runs real analyses and captures timing/output metrics.
"""
import asyncio
import httpx
import time
import json
import sys
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://localhost:8000/api"

TEST_IDEAS = [
    {
        "name": "AI Hiring Tool",
        "idea": "An AI platform that screens resumes, conducts async video interviews, and scores candidates on cultural fit and skills using LLMs. Targets mid-size tech companies.",
        "startup_name": "HireIQ"
    },
    {
        "name": "Micro SaaS Analytics",
        "idea": "A lightweight analytics dashboard for indie SaaS founders that tracks MRR, churn, LTV and sends weekly health reports. No code setup needed.",
        "startup_name": "PulseMetrics"
    }
]


async def run_analysis_timed(client: httpx.AsyncClient, test: dict) -> dict:
    print(f"\n>> Testing: {test['name']}")

    t_start = time.perf_counter()
    resp = await client.post(f"{BASE_URL}/analyze", json={
        "mode": "idea",
        "idea": test["idea"],
        "startup_name": test["startup_name"]
    }, timeout=30)

    if resp.status_code != 200:
        print(f"  FAILED: {resp.status_code} {resp.text}")
        return {}

    analysis_id = resp.json()["id"]
    t_started = time.perf_counter()
    print(f"  Started in {(t_started - t_start)*1000:.0f}ms | ID: {analysis_id}")

    progress_events = []

    async with client.stream("GET", f"{BASE_URL}/analyze/{analysis_id}/stream", timeout=300) as stream:
        async for line in stream.aiter_lines():
            if not line.startswith("data:"):
                continue
            raw = line[5:].strip()
            if not raw:
                continue
            try:
                event = json.loads(raw)
            except Exception:
                continue

            now = time.perf_counter()

            if event.get("type") == "progress":
                agent = event.get("agent", "unknown")
                msg = event.get("message", "")
                elapsed = now - t_start
                safe_msg = msg.encode("ascii", "ignore").decode().strip()
                progress_events.append({"agent": agent, "message": msg, "elapsed_s": round(elapsed, 2)})
                print(f"  [{elapsed:6.1f}s] [{agent}] {safe_msg}")

            elif event.get("type") == "complete":
                t_end = time.perf_counter()
                total_time = t_end - t_start
                data = event.get("data", {})

                competitors = data.get("competitors", {}).get("competitors", [])
                health_score = data.get("health_score", {})
                swot = data.get("swot", {})
                pitch_slides = data.get("pitch_deck", {}).get("slides", [])
                roadmap = data.get("roadmap", [])
                market = data.get("market", {})

                result = {
                    "name": test["name"],
                    "total_time_s": round(total_time, 1),
                    "num_progress_events": len(progress_events),
                    "competitors_found": len(competitors),
                    "health_score": health_score.get("overall_score"),
                    "swot_items": (
                        len(swot.get("strengths", [])) +
                        len(swot.get("weaknesses", [])) +
                        len(swot.get("opportunities", [])) +
                        len(swot.get("threats", []))
                    ),
                    "pitch_slides": len(pitch_slides),
                    "roadmap_phases": len(roadmap),
                    "tam": market.get("tam", {}).get("value") if isinstance(market.get("tam"), dict) else market.get("tam"),
                    "investment_rec": data.get("investor", {}).get("recommendation"),
                    "agents_fired": len(set(e["agent"] for e in progress_events)),
                    "progress_events": progress_events,
                }

                print(f"\n  COMPLETE in {total_time:.1f}s")
                print(f"     Competitors : {result['competitors_found']}")
                print(f"     Health Score: {result['health_score']}/100")
                print(f"     SWOT items  : {result['swot_items']}")
                print(f"     Pitch slides: {result['pitch_slides']}")
                print(f"     Investment  : {result['investment_rec']}")
                print(f"     TAM         : {result['tam']}")
                return result

            elif event.get("type") == "error":
                print(f"  ERROR: {event.get('message')}")
                return {}

    return {}


async def main():
    print("=" * 60)
    print("VentureLens AI -- Parallel Pipeline Benchmark")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)

    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(f"{BASE_URL}/health", timeout=5)
            print(f"[OK] Backend UP: {r.status_code}")
        except Exception as e:
            print(f"[FAIL] Backend not reachable: {e}")
            return

    results = []
    async with httpx.AsyncClient() as client:
        for test in TEST_IDEAS:
            result = await run_analysis_timed(client, test)
            if result:
                results.append(result)
            await asyncio.sleep(2)

    print("\n" + "=" * 60)
    print("BENCHMARK SUMMARY")
    print("=" * 60)

    if results:
        avg_time = sum(r["total_time_s"] for r in results) / len(results)
        avg_events = sum(r["num_progress_events"] for r in results) / len(results)

        print(f"\nRuns completed     : {len(results)}")
        print(f"Avg analysis time  : {avg_time:.1f}s")
        print(f"Avg SSE events     : {avg_events:.0f}")

        for r in results:
            print(f"\n[{r['name']}]")
            print(f"  Time         : {r['total_time_s']}s")
            print(f"  Health Score : {r['health_score']}/100")
            print(f"  Competitors  : {r['competitors_found']}")
            print(f"  SWOT Points  : {r['swot_items']}")
            print(f"  Pitch Slides : {r['pitch_slides']}")
            print(f"  VC Rec       : {r['investment_rec']}")
            print(f"  TAM          : {r['tam']}")

        BASELINE_AVG = 214.8  # measured from sequential benchmark
        improvement_pct = ((BASELINE_AVG - avg_time) / BASELINE_AVG) * 100

        print("\n" + "=" * 60)
        print("LATENCY IMPROVEMENT vs SEQUENTIAL BASELINE")
        print("=" * 60)
        print(f"  Sequential baseline : ~{BASELINE_AVG:.0f}s")
        print(f"  Parallel result     : ~{avg_time:.1f}s")
        print(f"  Improvement         : {improvement_pct:.1f}% faster")
        print(f"  Time saved          : ~{BASELINE_AVG - avg_time:.0f}s per analysis")

        with open("benchmark_results_parallel.json", "w") as f:
            json.dump(results, f, indent=2)
        print("\nFull results saved to benchmark_results_parallel.json")


if __name__ == "__main__":
    asyncio.run(main())
