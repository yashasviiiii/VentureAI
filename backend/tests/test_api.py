import unittest
from fastapi.testclient import TestClient
from app.main import app

class TestVentureLensAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_check(self):
        """Test health check route returns healthy status."""
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["service"], "VentureLens AI")

    def test_analyze_invalid_mode(self):
        """Test analyze endpoint rejects invalid modes."""
        response = self.client.post(
            "/api/analyze",
            json={"mode": "invalid_mode", "idea": "Test idea"}
        )
        # Should fail with 422 (pydantic validation)
        self.assertEqual(response.status_code, 422)

    def test_analyze_missing_fields_url(self):
        """Test URL mode requires a URL."""
        response = self.client.post(
            "/api/analyze",
            json={"mode": "url", "idea": "No URL provided"}
        )
        # FastAPI custom check returns 400
        self.assertEqual(response.status_code, 400)
        self.assertIn("URL is required", response.json()["detail"])

    def test_analyze_missing_fields_idea(self):
        """Test Idea mode requires a description."""
        response = self.client.post(
            "/api/analyze",
            json={"mode": "idea", "url": "https://notion.so"}
        )
        # FastAPI custom check returns 400
        self.assertEqual(response.status_code, 400)
        self.assertIn("Idea description is required", response.json()["detail"])

if __name__ == "__main__":
    unittest.main()
