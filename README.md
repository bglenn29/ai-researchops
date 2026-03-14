# AI ResearchOps Platform

An AI-powered document intelligence platform that enables natural language querying across research documents using Retrieval-Augmented Generation (RAG).

## What It Does

- Upload PDF research papers or ingest web pages
- Ask questions in plain English and get answers grounded in your documents
- Claude AI retrieves relevant chunks from a vector database and answers based on what's actually in your documents
- MCP-powered security analysis agent that uses Claude tool-calling to orchestrate security workflows
- Real-time stats dashboard tracking documents ingested and queries made

## Architecture
React Dashboard (port 3000)
|
FastAPI Backend (port 8000)
|
Claude AI Agent + MCP Tools
|
ChromaDB Vector Database
|
Document Ingestion Pipeline (PDFs + Web Pages)

## Tech Stack

- **Backend:** Python, FastAPI, LangChain
- **AI:** Anthropic Claude API, RAG pipeline, MCP tool-calling
- **Vector Database:** ChromaDB with HuggingFace embeddings
- **Frontend:** React, Axios
- **DevOps:** Docker, docker-compose

## Setup Instructions

### 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/ai-researchops.git
cd ai-researchops

### 2. Set up the backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn python-multipart langchain langchain-anthropic chromadb pypdf2 requests beautifulsoup4 python-dotenv anthropic sentence-transformers langchain-community langchain-chroma langchain-huggingface langchain-text-splitters

### 3. Add your API key
Create a `.env` file in the backend folder:
ANTHROPIC_API_KEY=your_key_here

### 4. Start the backend
uvicorn main:app --reload

### 5. Start the frontend
cd ../frontend
npm install
npm start

### 6. Open the app
Go to http://localhost:3000

## How to Use

1. Go to the **Documents** tab and upload a PDF or paste a URL
2. Go to the **Ask AI** tab and ask a question about your documents
3. Go to the **Security** tab and run a security analysis request

## Key Concepts

- **RAG (Retrieval Augmented Generation):** Documents are chunked, embedded into vectors, and stored in ChromaDB. When you ask a question, the most relevant chunks are retrieved and passed to Claude as context.
- **MCP (Model Context Protocol):** Claude uses tool-calling to decide which security tools to invoke based on the user's request.
- **Vector Embeddings:** Text is converted into numbers that capture semantic meaning, enabling similarity search across documents.