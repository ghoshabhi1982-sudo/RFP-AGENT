import os
import io
import uuid
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any

env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

from graph import rfp_graph
from agents.pricing import MOCK_TSHIRT_ESTIMATES

app = FastAPI(title="RFP Agent Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory job store (swap for Redis/DB in production)
jobs: dict[str, dict] = {}


class ProcessRequest(BaseModel):
    rfp_id: str
    rfp_text: str
    rfp_filename: str = "document.pdf"


class ChatRequest(BaseModel):
    rfp_id: str
    rfp_text: str
    question: str


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(file_bytes))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        return file_bytes.decode("utf-8", errors="ignore")


def run_graph(job_id: str, rfp_id: str, rfp_text: str, rfp_filename: str):
    jobs[job_id]["status"] = "running"
    try:
        initial_state: dict = {
            "rfp_id": rfp_id,
            "rfp_text": rfp_text,
            "rfp_filename": rfp_filename,
            "messages": [],
            "errors": [],
            "current_step": "planning",
        }
        result = rfp_graph.invoke(initial_state)
        jobs[job_id]["status"] = "complete"
        jobs[job_id]["result"] = result
    except Exception as e:
        jobs[job_id]["status"] = "error"
        jobs[job_id]["error"] = str(e)


@app.get("/health")
def health():
    return {"status": "ok", "service": "rfp-agents"}


@app.get("/estimation")
def get_estimation():
    """Return T-shirt size estimates. Called by the backend for lazy-generation."""
    return {"tshirt_estimates": MOCK_TSHIRT_ESTIMATES}


@app.post("/process")
async def process_rfp(req: ProcessRequest, background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    jobs[job_id] = {"status": "queued", "rfp_id": req.rfp_id, "result": None}
    background_tasks.add_task(run_graph, job_id, req.rfp_id, req.rfp_text, req.rfp_filename)
    return {"job_id": job_id, "status": "queued"}


@app.post("/upload")
async def upload_rfp(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    content = await file.read()
    rfp_text = extract_text_from_pdf(content)
    rfp_id = str(uuid.uuid4())
    job_id = str(uuid.uuid4())
    jobs[job_id] = {"status": "queued", "rfp_id": rfp_id, "result": None}
    background_tasks.add_task(run_graph, job_id, rfp_id, rfp_text, file.filename or "upload.pdf")
    return {"job_id": job_id, "rfp_id": rfp_id, "status": "queued", "filename": file.filename}


@app.get("/jobs/{job_id}")
def get_job(job_id: str):
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    response: dict[str, Any] = {"job_id": job_id, "status": job["status"]}
    if job["status"] == "complete" and job.get("result"):
        r = job["result"]
        response["result"] = {
            "rfp_id": r.get("rfp_id"),
            "plan": r.get("plan"),
            "plan_steps": r.get("plan_steps", []),
            "functional_requirements": r.get("functional_requirements", []),
            "technical_requirements": r.get("technical_requirements", []),
            "commercial_requirements": r.get("commercial_requirements", []),
            "compliance_score": r.get("compliance_score"),
            "compliance_checklist": r.get("compliance_checklist", []),
            "solution_approach": r.get("solution_approach"),
            "architecture": r.get("architecture"),
            "methodology": r.get("methodology"),
            "differentiators": r.get("differentiators", []),
            "total_price": r.get("total_price"),
            "cost_breakdown": r.get("cost_breakdown", {}),
            "effort_estimate": r.get("effort_estimate", {}),
            "proposal_draft": r.get("proposal_draft"),
            "executive_summary": r.get("executive_summary"),
            "final_proposal": r.get("final_proposal"),
            "confidence_score": r.get("confidence_score"),
            "review_findings": r.get("review_findings", []),
            "qa_passed": r.get("qa_passed"),
            "tshirt_estimates": r.get("tshirt_estimates", []),
        }
    elif job["status"] == "error":
        response["error"] = job.get("error")
    return response


@app.post("/chat")
async def chat_with_rfp(req: ChatRequest):
    from langchain_anthropic import ChatAnthropic
    from langchain_core.messages import HumanMessage, SystemMessage

    llm = ChatAnthropic(model="claude-sonnet-4-6", temperature=0.5)
    context = req.rfp_text[:4000]

    response = llm.invoke([
        SystemMessage(content="You are an expert RFP assistant. Answer questions about the provided RFP document clearly and concisely."),
        HumanMessage(content=f"RFP Document:\n{context}\n\nQuestion: {req.question}"),
    ])

    return {"answer": response.content, "rfp_id": req.rfp_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
