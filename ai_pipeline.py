
import logging
import requests

from entity_cache import smart_spell_check


logger = logging.getLogger(__name__)


def llm_options(effort: str, claude_model: str) -> dict:
    """Extra request options for Claude Sonnet 5.5."""
    if "sonnet-5-5" not in claude_model:
        return {}

    return {
        "extra_body": {
            "thinking": {"type": "between_tools"},
            "output_config": {"effort": effort}
        }
    }


def execute_via_company_api(
    sql_query: str,
    db_api_key: str,
    live_query_url: str,
    hana_session,
):
    clean_sql = sql_query.replace("```sql", "").replace("```", "").strip()
    check_query = clean_sql.upper()

    if not check_query.startswith("SELECT") or any(
        keyword in check_query
        for keyword in [
            "DROP ", "DELETE ", "UPDATE ", "INSERT ",
            "ALTER ", "EXEC ", "CREATE "
        ]
    ):
        return [{"error": "Security Alert: Only SELECT queries are permitted."}]

    try:
        headers = {
            "QIKCHAT-API-KEY": db_api_key,
            "Content-Type": "application/json",
        }

        response = hana_session.post(
            live_query_url,
            headers=headers,
            data=clean_sql.encode("utf-8"),
            timeout=120,
        )

        response.raise_for_status()

        data = response.json()

        if isinstance(data, dict) and any(
            k.lower() in ["error", "message", "errormessage"]
            for k in data.keys()
        ):
            return [{"error": str(data)}]

        data_list = (
            data if isinstance(data, list)
            else data.get("value", data.get("results", []))
        )

        is_aggregate = any(
            k in check_query for k in ["SUM(", "COUNT(", "GROUP BY"]
        )

        if not is_aggregate and isinstance(data_list, list) and len(data_list) > 100:
            logger.warning(
                f"Large data dump intercepted: {len(data_list)} rows. Truncating to 100."
            )
            return {
                "system_message": (
                    f"Data was too large ({len(data_list)} rows). "
                    "Here are the first 100 items."
                ),
                "data": data_list[:100],
            }

        return data_list

    except requests.exceptions.RequestException as e:
        print(f"CONNECTION ERROR: {str(e)}")
        return [{"error": f"API Request Failed: {str(e)}"}]


def load_business_rules(rules_file_path: str) -> str:
    """Reads business_rules.md to inject into the LLM prompt."""
    try:
        with open(rules_file_path, "r", encoding="utf-8") as file:
            return file.read()
    except FileNotFoundError:
        print("Warning: business_rules.md not found. Proceeding without business rules.")
        return ""
