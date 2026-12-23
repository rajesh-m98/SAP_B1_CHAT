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
