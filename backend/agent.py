import anthropic
from pipeline import vectorstore
from dotenv import load_dotenv

load_dotenv()

client = anthropic.Anthropic()

def query_documents(question: str) -> dict:
    docs = vectorstore.similarity_search(question, k=4)
    seen = set()
    unique_docs = []
    for doc in docs:
        if doc.page_content not in seen:
            seen.add(doc.page_content)
            unique_docs.append(doc)

    context = "\n\n".join([d.page_content for d in unique_docs])

    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        messages=[{
            "role": "user",
            "content": f"You are a research assistant. Use the following context from research documents to answer the question. If the answer isn't in the context, say so.\n\nContext:\n{context}\n\nQuestion: {question}"
        }]
    )
    return {
        "answer": response.content[0].text,
        "sources": [d.page_content[:200] for d in unique_docs]
    }
