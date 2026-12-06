"""Automated AppSec & QA tests for TalkVibe backend."""

import sys
from pathlib import Path
import unittest
from unittest.mock import patch

# Ensure backend/ is on sys.path
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient

from app.main import app
from app.schemas import sanitize_text


class TestTalkVibeSecurity(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_missing_bearer_token_returns_401(self) -> None:
        resp = self.client.get("/api/history")
        self.assertEqual(resp.status_code, 401)

    def test_invalid_firebase_token_returns_401(self) -> None:
        with patch("app.auth.firebase_admin._apps", {"default": object()}), patch(
            "app.auth.firebase_auth.verify_id_token",
            side_effect=ValueError("invalid token"),
        ):
            resp = self.client.get(
                "/api/history",
                headers={"Authorization": "Bearer bad-token"},
            )
            self.assertEqual(resp.status_code, 401)

    def test_idor_history_transcript_blocked(self) -> None:
        user_b = {
            "id": 2,
            "firebase_uid": "uid-b",
            "email": "userb@example.com",
            "display_name": "User B",
            "avatar_url": "",
            "role": "learner",
        }

        def mock_call_sp(proc_name: str, args=()):
            if proc_name == "sp_sync_google_user":
                return [user_b]
            return []

        def mock_call_sp_multi(proc_name: str, args=()):
            # sp_get_session_transcript(session_uuid, user_id) returns empty for User B
            return [[], []]

        with patch("app.auth._verify_firebase_token", return_value={"uid": "uid-b", "email": "userb@example.com"}), patch(
            "app.auth.call_sp", side_effect=mock_call_sp
        ), patch("app.routers.history.call_sp_multi", side_effect=mock_call_sp_multi):
            resp = self.client.get(
                "/api/history/user-a-session-uuid",
                headers={"Authorization": "Bearer valid-b"},
            )
            self.assertEqual(resp.status_code, 404)

    def test_idor_send_message_blocked(self) -> None:
        user_b = {
            "id": 2,
            "firebase_uid": "uid-b",
            "email": "userb@example.com",
            "display_name": "User B",
            "avatar_url": "",
            "role": "learner",
        }

        def mock_call_sp(proc_name: str, args=()):
            if proc_name == "sp_sync_google_user":
                return [user_b]
            if proc_name == "sp_get_session_for_chat":
                return []
            return []

        with patch("app.auth._verify_firebase_token", return_value={"uid": "uid-b", "email": "userb@example.com"}), patch(
            "app.auth.call_sp", side_effect=mock_call_sp
        ), patch("app.routers.sessions.call_sp", side_effect=mock_call_sp):
            resp = self.client.post(
                "/api/sessions/999/message",
                json={"message_text": "Hello"},
                headers={"Authorization": "Bearer valid-b"},
            )
            self.assertEqual(resp.status_code, 404)

    def test_admin_logs_restricted_to_super_admin(self) -> None:
        learner = {
            "id": 2,
            "firebase_uid": "uid-b",
            "email": "userb@example.com",
            "display_name": "User B",
            "avatar_url": "",
            "role": "learner",
        }
        admin = {
            "id": 1,
            "firebase_uid": "uid-admin",
            "email": "teguhe@gmail.com",
            "display_name": "Teguh Prasetyo",
            "avatar_url": "",
            "role": "super_admin",
        }

        with patch("app.auth._verify_firebase_token", return_value={"uid": "uid-b", "email": "userb@example.com"}), patch(
            "app.auth.call_sp", return_value=[learner]
        ):
            for path in ("/api/admin/logs", "/api/admin/audit-logs"):
                resp = self.client.get(path, headers={"Authorization": "Bearer valid-b"})
                self.assertEqual(resp.status_code, 403)

        with patch("app.auth._verify_firebase_token", return_value={"uid": "uid-admin", "email": "teguhe@gmail.com"}), patch(
            "app.auth.call_sp", return_value=[admin]
        ), patch("app.routers.admin.call_sp", return_value=[]):
            for path in ("/api/admin/logs", "/api/admin/audit-logs"):
                resp = self.client.get(path, headers={"Authorization": "Bearer valid-admin"})
                self.assertEqual(resp.status_code, 200)
                self.assertEqual(resp.json(), [])

    def test_xss_sanitization_on_topic_title(self) -> None:
        cleaned = sanitize_text('<script>alert("xss")</script>Coffee Shop')
        self.assertNotIn("<script>", cleaned)
        self.assertNotIn("</script>", cleaned)
        self.assertIn("Coffee Shop", cleaned)


if __name__ == "__main__":
    unittest.main()
