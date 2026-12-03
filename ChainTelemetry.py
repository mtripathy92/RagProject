import re
import time
from langchain_core.messages import AIMessage
from langchain_core.output_parsers import StrOutputParser


def _overlap(a: str, b: str) -> float | None:
    if not a or not b:
        return None
    ta = set(re.findall(r"[a-z0-9]{4,}", a.lower()))
    tb = set(re.findall(r"[a-z0-9]{4,}", b.lower()))
    return round(len(ta & tb) / len(ta), 2) if ta else 0.0


class ChainTelemetry:
    def __init__(self, llm=None):
        self.llm = llm
        self.parser = StrOutputParser()

    def _base_schema(self, route: str) -> dict:
        return {
            "route": route,
            "answer": None,
            "sql_query": None,
            "input_tokens": None,
            "output_tokens": None,
            "total_tokens": None,
            "model_name": None,
            "retriever_ms": None,
            "total_ms": None,
            "effectiveness": {
                "has_select": None,
                "question_overlap": None,
                "context_overlap": None,
            },
        }

    def _add_usage(self, target: dict, msg: AIMessage | None):
        if msg is None:
            return
        usage = getattr(msg, "usage_metadata", None) or {}
        resp_meta = getattr(msg, "response_metadata", None) or {}

        for key in ("input_tokens", "output_tokens", "total_tokens"):
            val = usage.get(key)
            if val is not None:
                target[key] = (target[key] or 0) + val

        if target["model_name"] is None:
            target["model_name"] = resp_meta.get("model_name") or resp_meta.get("model")

    def parse_rag_response(
        self,
        response: AIMessage,
        question: str = "",
        context: str = "",
        retriever_ms: float | None = None,
        total_ms: float | None = None,
    ) -> dict:
        result = self._base_schema("vector")
        answer = self.parser.invoke(response)
        self._add_usage(result, response)
        result.update(
            {
                "answer": answer,
                "retriever_ms": retriever_ms,
                "total_ms": total_ms,
            }
        )
        result["effectiveness"].update(
            {
                "question_overlap": _overlap(question, answer),
                "context_overlap": _overlap(context, answer),
            }
        )
        return result

    def run_sql_rag(self, ticket_sql_rag, question: str) -> dict:
        result = self._base_schema("sql")

        # 1. Generate & clean SQL
        t0 = time.perf_counter()
        raw_sql = ticket_sql_rag.sql_query_chain.invoke({"question": question})
        sql = ticket_sql_rag.clean_sql(raw_sql)
        sql_ms = (time.perf_counter() - t0) * 1000

        # 2. Execute SQL against DB
        t1 = time.perf_counter()
        db_result = ticket_sql_rag.db.run(sql)
        db_ms = (time.perf_counter() - t1) * 1000

        # 3. Generate natural language answer
        from langchain_core.prompts import ChatPromptTemplate

        system_prompt = (
            "You are a TelecomCo support analytics assistant.\n"
            "Given a user question and the SQL query result from our tickets database,\n"
            "provide a clear, concise natural language answer.\n"
            "Be specific with numbers and facts from the data."
        )
        answer_prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "Question: {question}\nSQL Result: {result}\n\nAnswer:"),
        ])
        llm = self.llm or getattr(ticket_sql_rag, "llm", None)

        t2 = time.perf_counter()
        ai_msg = (answer_prompt | llm).invoke({"question": question, "result": db_result})
        ans_ms = (time.perf_counter() - t2) * 1000

        answer = ai_msg.content if isinstance(ai_msg, AIMessage) else str(ai_msg)
        if isinstance(ai_msg, AIMessage):
            self._add_usage(result, ai_msg)

        # Map sql_ms + ans_ms into llm_ms, and total_ms across all 3 steps
        llm_ms = round(sql_ms + ans_ms, 1)
        total_ms = round(sql_ms + db_ms + ans_ms, 1)

        result.update(
            {
                "answer": answer,
                "sql_query": sql,
                "total_ms": llm_ms,
            }
        )
        result["effectiveness"].update(
            {
                "has_select": bool(re.search(r"\bselect\b", sql, re.I)),
                "question_overlap": _overlap(question, answer),
                "context_overlap": _overlap(str(db_result), answer),
            }
        )
        return result