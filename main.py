from contextlib import asynccontextmanager
from datetime import datetime
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from TelemetryLogger import TelemetryLogger
from app import TelecomRAGService
from roleIdentification import check_access

rag_service = TelecomRAGService()
telemetry_logger = TelemetryLogger("data/chain_telemetry.db")

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        rag_service.initialize()
    except Exception as e:
        print(f"Error setting up indexing or LLM chain: {e}")
    yield


app = FastAPI(title="Telecom Hybrid RAG API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserDetails(BaseModel):
    name: str
    email: str

class QuestionRequest(BaseModel):
    question: str
    user: UserDetails


@app.post("/ask")
def ask(payload: QuestionRequest):
    question = payload.question
    user_name = payload.user.name
    user_email = payload.user.email

    print("Question:", question)
    print("User:", user_name)
    print("Email:", user_email)

    if not rag_service.is_ready:
        raise HTTPException(status_code=500, detail="RAG system not initialized properly.")
    try:
        response = rag_service.ask(payload.question, user_email)
        response["user_email"] = user_email
        response["user_name"] = user_name
        response["timestamp"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        row_id = telemetry_logger.insert(response)
        print(f"Response from RAG Service: {response}========>type: {type(response)}")
        new_dict = {
            "answer": response["answer"],
            "route": response["route"],
            "Query": response["sql_query"]
        }
        print(f"Returning to frontend: {new_dict}")
        return new_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    # Runs local FastAPI instance on port 8000
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000
    )