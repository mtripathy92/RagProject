import sqlite3
from datetime import datetime


class TelemetryLogger:
    def __init__(self, db_path: str = "data/chain_telemetry.db"):
        self.db_path = db_path
        self._init_db()

    def _init_db(self) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS telemetry_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    route TEXT,
                    answer TEXT,
                    sql_query TEXT,
                    input_tokens INTEGER,
                    output_tokens INTEGER,
                    total_tokens INTEGER,
                    model_name TEXT,
                    retriever_ms REAL,
                    llm_ms REAL,
                    total_ms REAL,
                    has_select INTEGER,
                    question_overlap REAL,
                    context_overlap REAL,
                    user_email TEXT,
                    user_name TEXT,
                    timestamp TEXT
                )
            """)

    def insert(self, record: dict) -> int:
        """Flattens and inserts a telemetry dictionary, returning the new row ID."""
        eff = record.get("effectiveness") or {}
        has_select = eff.get("has_select")
        if isinstance(has_select, bool):
            has_select = int(has_select)

        timestamp = record.get("timestamp") or datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute(
                """
                INSERT INTO telemetry_logs (
                    route, answer, sql_query,
                    input_tokens, output_tokens, total_tokens, model_name,
                    retriever_ms, llm_ms, total_ms,
                    has_select, question_overlap, context_overlap,
                    user_email, user_name, timestamp
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    record.get("route"),
                    record.get("answer"),
                    record.get("sql_query"),
                    record.get("input_tokens"),
                    record.get("output_tokens"),
                    record.get("total_tokens"),
                    record.get("model_name"),
                    record.get("retriever_ms"),
                    record.get("llm_ms"),
                    record.get("total_ms"),
                    has_select,
                    eff.get("question_overlap"),
                    eff.get("context_overlap"),
                    record.get("user_email"),
                    record.get("user_name"),
                    timestamp,
                ),
            )
            return cursor.lastrowid