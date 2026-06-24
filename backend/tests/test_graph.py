import unittest
import asyncio
from unittest.mock import MagicMock, AsyncMock, patch
from langchain_core.outputs import ChatGeneration, ChatResult
from langchain_core.messages import AIMessage

# Set dummy environment variable before imports
import os
os.environ["GOOGLE_API_KEY"] = "fake-key-for-testing"

from app.agents.graph import build_graph
from app.agents.state import AgentState


class TestAgentGraphEndToEnd(unittest.TestCase):
    def setUp(self):
        self.graph = build_graph()

    @patch("langchain_google_genai.ChatGoogleGenerativeAI.ainvoke")
    @patch("app.agents.competitor_discovery.web_search")
    @patch("app.agents.market_opportunity.web_search")
    @patch("app.tools.crawler.crawl_url")
    def test_e2e_idea_mode(self, mock_crawl, mock_mo_search, mock_cd_search, mock_ainvoke):
        """Test the multi-agent graph from end to end in 'idea' mode using mocked LLM responses."""
        # 1. Setup mocks
        mock_crawl.return_value = MagicMock(success=False, error="Not called in idea mode")
        
        # Mock web search to return search results
        from app.tools.web_search import SearchResult
        search_res = [
            SearchResult(title="Market report 2025", url="https://report.com", snippet="The market is growing rapidly.", score=0.9)
        ]
        mock_mo_search.return_value = search_res
        mock_cd_search.return_value = search_res

        # Define mock responses for different nodes
        def mock_ainvoke_side_effect(prompt, *args, **kwargs):
            # Check the content of the prompt to determine which agent/service is calling it
            prompt_str = str(prompt)
            print(f"=== MOCK PROMPT SUBMITTED ===\n{prompt_str[:150]}...\n")
            
            # Helper to create an AIMessage response
            def make_response(content_str):
                msg = AIMessage(content=content_str)
                return msg

            if "detailed 3-paragraph business description" in prompt_str.lower():
                return make_response("LectureAI is an innovative AI platform designed for college students. It transcribes and summarizes lecture recordings into high-quality notes and quizzes. The business monetizes via a premium subscription model.")
            elif "industry classifier" in prompt_str.lower():
                return make_response('{"category": "AI/ML", "target_audience": "students", "market_segment": "EdTech AI notes", "reasoning": "Fits education vertical.", "confidence_score": 85, "confidence_explanation": "Clear data"}')
            elif "business model canvas" in prompt_str.lower():
                return make_response('{"revenue_model": "Subscription", "pricing_strategy": "$9/mo", "customer_acquisition": "Virality", "business_type": "B2C", "monetization_type": "Subscription", "canvas": {"value_proposition": "Auto-notes", "customer_segments": "Students", "channels": "App store", "customer_relationships": "Automated", "key_activities": "R&D", "key_resources": "Compute", "key_partners": "Universities", "cost_structure": "API costs", "revenue_streams": "Subscriptions"}, "confidence_score": 80, "confidence_explanation": "Standard model"}')
            elif "competitive intelligence" in prompt_str.lower():
                return make_response('{"competitors": [{"name": "Quizlet", "description": "Flashcards app", "pricing": "Free/Freemium", "market_reach": "Global", "key_differentiator": "Size", "website": "quizlet.com", "type": "indirect"}], "differentiation_summary": "We use advanced video analysis.", "market_gap_evidence": "No direct competitor uses custom video summaries.", "market_map": [{"name": "LectureAI", "x_position": 40, "y_position": 80, "label_x": "Cost", "label_y": "Features"}, {"name": "Quizlet", "x_position": 20, "y_position": 40, "label_x": "Cost", "label_y": "Features"}], "confidence_score": 75, "confidence_explanation": "High coverage"}')
            elif "market sizing" in prompt_str.lower() or "market opportunity analysis" in prompt_str.lower():
                return make_response('{"tam": {"value": "$10B by 2030", "source_name": "Report", "source_url": "http://source.com", "reasoning": "Standard TAM"}, "sam": {"value": "$2B", "source_name": "Report", "source_url": "http://source.com", "reasoning": "Standard SAM"}, "som": {"value": "$50M", "source_name": "Assumption", "source_url": null, "reasoning": "SOM capture"}, "growth_rate": {"value": "15% CAGR", "source_name": "Report", "source_url": "http://source.com", "reasoning": "Growth"}, "trends": ["AI tutoring"], "key_drivers": ["Cheaper compute"], "sources": ["Fake Report"], "confidence_score": 85, "confidence_explanation": "Good data"}')
            elif "swot analyses" in prompt_str.lower() or "conducting swot" in prompt_str.lower():
                return make_response('{"strengths": [{"point": "Proprietary models", "evidence": "Unique matching algorithm"}], "weaknesses": [{"point": "Early stage", "evidence": "Pre-launch status"}], "opportunities": [{"point": "Global expansion", "evidence": "Worldwide market segment"}], "threats": [{"point": "Big tech competitors", "evidence": "Established players in search"}], "confidence_score": 80, "confidence_explanation": "Comprehensive context"}')
            elif "adversarial venture capitalist" in prompt_str.lower() or "why it might fail" in prompt_str.lower():
                return make_response('{"why_it_might_fail": [{"title": "High CAC", "description": "High marketing cost", "mitigation": "Referral loop"}], "critical_bottlenecks": ["API latency"], "red_flags": ["API dependency"]}')
            elif "investor memo" in prompt_str.lower():
                return make_response('{"investment_thesis": "High potential B2C EdTech startup.", "market_potential": "Excellent", "defensibility": "Medium", "growth_potential": "High", "major_risks": ["Adoption"], "exit_opportunities": ["Acquisition"], "recommendation": "Buy", "bull_case": "Large market scaling fast", "bear_case": "Cloned by big techs", "debate_transcript": [{"role": "Bull Investor", "message": "Good project"}, {"role": "Bear Investor", "message": "Low moats"}], "confidence_score": 75, "confidence_explanation": "Solid rationale"}')
            elif "evaluation expert" in prompt_str.lower():
                return make_response('{"market": {"score": 85, "reason": "Reason", "evidence": "TAM", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "competition": {"score": 75, "reason": "Reason", "evidence": "Few direct", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "innovation": {"score": 90, "reason": "Reason", "evidence": "Unique features", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "scalability": {"score": 80, "reason": "Reason", "evidence": "High margin", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "monetization": {"score": 70, "reason": "Reason", "evidence": "SaaS model", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "execution_complexity": {"score": 60, "reason": "Reason", "evidence": "Standard code", "pros": ["Pro"], "cons": ["Con"], "confidence_score": 80, "confidence_explanation": "Data ok"}, "summary": "Great idea."}')
            elif "compelling pitch deck" in prompt_str.lower():
                return make_response('{"slides": [{"title": "Problem", "content": "Studying is hard.", "bullets": ["Too long", "Hard to focus"]}]}')
            elif "execution roadmap" in prompt_str.lower():
                return make_response('{"roadmap": [{"phase": "30-day", "title": "MVP", "tasks": ["Build design"]}]}')
            elif "world-class startup advisor" in prompt_str.lower():
                return make_response('{"biggest_risk": "Adoption", "biggest_opportunity": "First mover", "suggested_mvp": "Simple chrome extension", "go_to_market": "TikTok", "first_100_customers": "Post on reddit"}')
            
            # Fallback
            print(f"!!! FALLBACK ACTIVATED FOR PROMPT !!!\n{prompt_str}\n")
            return make_response('{}')

        mock_ainvoke.side_effect = mock_ainvoke_side_effect

        # 2. Define initial state
        initial_state: AgentState = {
            "mode": "idea",
            "input_url": None,
            "input_idea": "An AI platform that converts college lecture recordings into notes, quizzes, and revision plans.",
            "startup_name": "LectureAI",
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

        # 3. Run the graph synchronously using asyncio.run
        final_state = asyncio.run(self.graph.ainvoke(initial_state))

        # 4. Assertions to verify correct passage and population
        self.assertIsNotNone(final_state)
        self.assertEqual(final_state["mode"], "idea")
        self.assertEqual(final_state["industry"]["category"], "AI/ML")
        self.assertEqual(final_state["business_model"]["monetization_type"], "Subscription")
        self.assertEqual(len(final_state["competitors"]["competitors"]), 1)
        self.assertEqual(final_state["market"]["tam"]["value"], "$10B by 2030")
        self.assertEqual(final_state["swot"]["strengths"][0]["point"], "Proprietary models")
        self.assertEqual(final_state["investor"]["recommendation"], "Buy")
        self.assertEqual(final_state["health_score"]["overall_score"], 80)  # computed using weights in score_calculator
        self.assertIsNotNone(final_state["pitch_deck"])
        self.assertIsNotNone(final_state["roadmap"])
        self.assertIsNotNone(final_state["founder_feedback"])
        self.assertIsNotNone(final_state["challenges"])
        self.assertEqual(final_state["challenges"]["why_it_might_fail"][0]["title"], "High CAC")
        
        # Verify progress logging populated
        self.assertTrue(len(final_state["progress"]) > 0)
        agents_logged = [p["agent"] for p in final_state["progress"]]
        self.assertIn("industry_classifier", agents_logged)
        self.assertIn("business_model", agents_logged)
        self.assertIn("competitor_discovery", agents_logged)
        self.assertIn("market_opportunity", agents_logged)
        self.assertIn("swot", agents_logged)
        self.assertIn("investor", agents_logged)
        self.assertIn("challenge_analyst", agents_logged)
        self.assertIn("score_calculator", agents_logged)
        self.assertIn("report_generator", agents_logged)


if __name__ == "__main__":
    unittest.main()

