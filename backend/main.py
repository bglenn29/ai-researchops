from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pipeline import ingest_pdf, ingest_url
from agent import query_documents
from mcp_tools import run_security_analysis
import shutil, os, tempfile
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# Simple in-memory stats tracker
stats = {"documents_ingested": 0, "queries_made": 0}

class QueryRequest(BaseModel):
    question: str

class ScanRequest(BaseModel):
    request: str

class UrlRequest(BaseModel):
    url: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/stats")
def get_stats():
    return stats

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name
    chunks = ingest_pdf(tmp_path)
    os.unlink(tmp_path)
    stats["documents_ingested"] += 1
    return {"message": f"Ingested {chunks} chunks"}

@app.post("/ingest-url")
def ingest_url_route(request: UrlRequest):
    chunks = ingest_url(request.url)
    stats["documents_ingested"] += 1
    return {"message": f"Ingested {chunks} chunks from {request.url}"}

@app.post("/query")
def query(request: QueryRequest):
    result = query_documents(request.question)
    stats["queries_made"] += 1
    return result

@app.post("/mcp/scan")
def scan(request: ScanRequest):
    result = run_security_analysis(request.request)
    return result