import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import dashboard_manager


def dashboard_response(dashboard):
    return SimpleNamespace(
        content=[
            SimpleNamespace(
                type="tool_use",
                name="return_dashboard_json",
                input=dashboard,
            )
        ],
        usage=SimpleNamespace(input_tokens=1, output_tokens=1),
    )


class DashboardManagerTests(unittest.TestCase):
    @patch("dashboard_manager.requests.put")
    def test_update_dashboard_json_uses_put_with_dashboard_filter(self, put_mock):
        put_mock.return_value = SimpleNamespace(
            status_code=200,
            text="",
            raise_for_status=lambda: None,
        )

        dashboard_manager.update_dashboard_json(
            7, 3, 12, '{"dashboardTitle":"Owner\'s sales"}'
        )

        args, kwargs = put_mock.call_args
        self.assertEqual(args[0], dashboard_manager.UPDATE_URL)
        self.assertIn('UPDATE "PAI_AI"."AI_WS_DASHBOARDS"', kwargs["data"])
        self.assertIn('"USER_ID"=7', kwargs["data"])
        self.assertIn('"WS_ID"=3', kwargs["data"])
        self.assertIn('"DHB_ID"=12', kwargs["data"])
        self.assertIn("Owner''s sales", kwargs["data"])

    @patch("dashboard_manager.insert_dashboard_rows")
    @patch("dashboard_manager.save_dashboard_local")
    @patch("dashboard_manager.update_dashboard_json")
    @patch("dashboard_manager.open_dashboard")
    def test_refresh_updates_snapshot_without_inserting_rows(
        self, open_mock, update_mock, _save_local_mock, insert_mock
    ):
        open_mock.return_value = {
            "dashboard": {"dashboardTitle": "Updated"},
            "dhbName": "Sales",
            "dhbPrompt": "Sales overview",
            "dhbStatus": "COMPLETED",
            "queries": [{"queryId": 1, "sql": "SELECT 1", "queryOrder": 1}],
            "inputTokens": 0,
            "outputTokens": 0,
        }

        result = dashboard_manager.refresh_dashboard(7, 3, 12, lambda _sql: [])

        update_mock.assert_called_once_with(
            7, 3, 12, '{"dashboardTitle": "Updated"}'
        )
        insert_mock.assert_not_called()
        self.assertEqual(result["dashboardJson"], '{"dashboardTitle": "Updated"}')

    @patch("dashboard_manager.load_business_rules", return_value="")
    @patch("dashboard_manager.llm_options", return_value={})
    @patch("dashboard_manager.client.messages.create")
    def test_retries_text_component_with_missing_insight(
        self, create_mock, _llm_options_mock, _business_rules_mock
    ):
        create_mock.side_effect = [
            dashboard_response({
                "dashboardTitle": "Sales",
                "components": [
                    {"id": "summary", "type": "text", "title": "Summary"}
                ],
            }),
            dashboard_response({
                "dashboardTitle": "Sales",
                "components": [
                    {
                        "id": "summary",
                        "type": "text",
                        "title": "Summary",
                        "insight": "Sales totaled 10.",
                    }
                ],
            }),
        ]

        dashboard, _, _ = dashboard_manager._generate_dashboard_json(
            "Summarize sales",
            {"1": {"status": "SUCCESS", "data": [{"sales": 10}]}},
        )

        self.assertEqual(dashboard["components"][0]["insight"], "Sales totaled 10.")
        retry_request = json.loads(create_mock.call_args_list[1].kwargs["messages"][0]["content"])
        self.assertIn("non-empty insight", retry_request["correction"])


if __name__ == "__main__":
    unittest.main()
