# VentureLens AI — Multi-Agent Startup Intelligence Platform

VentureLens AI is a production-grade generative AI platform that evaluates startup ideas and existing companies. By orchestrating a pipeline of specialized AI agents, web crawlers, and market analysis engines, VentureLens AI delivers an investor-ready evaluation report complete with market sizing, SWOT analysis, and actionable advisory feedback.

---

## Architecture & Agent Pipeline

The platform uses **LangGraph** to construct a stateful multi-agent system, querying **Gemini 2.5 Flash** for strategic reasoning and content synthesis.

```mermaid
graph TD
    A[User Input] --> B{Mode?}
    B -- URL --> C[Playwright Crawler]
    B -- Idea --> D[Idea Prep Node]
    C --> E[Content Extractor]
    E --> D
    D --> F[Industry Classifier Agent]
    F --> G[Business Model Agent]
    G --> H[Competitor Discovery Agent]
    H --> I[Market Opportunity Agent]
    I --> J[SWOT Agent]
    J --> K[Investor Agent]
    K --> L[Score Calculator Service]
    L --> M[Report Generator Service]
    M --> N[SSE Live Stream / Final Report]
```

### The 6 Specialized Agents
1. **Industry Classifier**: Identifies product verticals, customer categories, and ideal client profiles.
2. **Business Model Canvas**: Constructs key value propositions, cost drivers, customer acquisition strategies, and revenue models.
3. **Competitor Discovery**: Combines Tavily search and LLM synthesis to construct a detailed direct and indirect competitor matrix.
4. **Market Opportunity**: Estimates TAM, SAM, SOM, growth rates, and tracks industry trends.
5. **SWOT Assessor**: Diagnoses internal strengths, weaknesses, external opportunities, and threats.
6. **Investment Committee**: Evaluates defensibility, risks, exit routes, and issues a final Investment Recommendation (e.g., Buy, Hold, Pass).

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- [Google AI Studio Gemini API Key](https://aistudio.google.com/)
- Optional: [Tavily API Key](https://tavily.com/) (For web search, defaults to DuckDuckGo search fallback if not provided)

---

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

4. Install Playwright browsers:
   ```bash
   playwright install chromium
   ```

5. Configure environment variables. Copy `.env.example` to `.env` and fill in your Gemini API key:
   ```bash
   copy .env.example .env
   ```
   Open `.env` and configure:
   ```env
   GOOGLE_API_KEY=AIzaSy...
   TAVILY_API_KEY=tvly-...
   ```

6. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The API will be available at `http://localhost:8000` (docs at `/docs`).

---

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Verification & Tests

A testing script is provided in `backend/tests/test_api.py` to verify backend pipeline responses and API status endpoints. To run verification tests:
```bash
cd backend
python -m unittest tests/test_api.py
```
