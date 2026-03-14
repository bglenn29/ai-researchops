FROM python:3.11-slim

WORKDIR /app

COPY . .

RUN pip install fastapi uvicorn python-multipart langchain langchain-anthropic chromadb pypdf2 requests beautifulsoup4 python-dotenv anthropic sentence-transformers langchain-community langchain-chroma langchain-huggingface langchain-text-splitters

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]