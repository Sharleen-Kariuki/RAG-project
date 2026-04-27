import os
import shutil
import json
import uuid
from fastapi import FastAPI, Request, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from src.data_loader import load_all_documents
from src.vectorstore import FaissVectorStore
from src.search import RAGSearch

# Initialize FastAPI app
app = FastAPI()

# Enable CORS so frontend can access it
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://localhost:5174", 
        "http://127.0.0.1:5173", 
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Preload your RAG components when server starts
docs = load_all_documents("data")
store = FaissVectorStore("faiss_store")
store.build_from_documents(docs)
store.load()
rag_search = RAGSearch()

@app.post("/ask")
async def ask(request: Request):
    """Endpoint to handle frontend queries"""
    data = {}
    try:
        data = await request.json()
        query = data.get("query", "")
        summary = rag_search.search_and_summarize(query, top_k=3)
        if summary:
            summary = summary.replace("**", "") 
        return {"query": query, "summary": summary}
    except Exception as e:
        import traceback
        trace_str = traceback.format_exc()
        print("CRASH IN /ask:", trace_str)
        return {"query": data.get("query", ""), "summary": f"Server Error: {str(e)}"}

class ContentEntry(BaseModel):
    tribe: str
    category: str
    content: str

class ReportEntry(BaseModel):
    user_id: str | None = None
    reason: str
    details: str
    message: str | None = None

def get_metadata():
    file_path = os.path.join("data", "metadata.json")
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "tribes": ['Kikuyu', 'Luo', 'Kalenjin', 'Kamba', 'Maasai', 'Luhya', 'Mijikenda', 'Meru'], 
        "categories": ['creation_story', 'greetings', 'initiation_rites', 'naming_ceremonies', 'proverbs', 'traditional_medicine', 'folklore']
    }

def save_metadata(data):
    file_path = os.path.join("data", "metadata.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def get_knowledge_data():
    file_path = os.path.join("data", "knowledge.json")
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def save_knowledge_data(data):
    file_path = os.path.join("data", "knowledge.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def get_reports_data():
    file_path = os.path.join("data", "reports.json")
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def save_reports_data(data):
    file_path = os.path.join("data", "reports.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def rebuild_store():
    # Only need to clear the index/metadata before rebuild
    store.index = None
    store.metadata = []
    # Load from the updated knowledge.json
    updated_docs = load_all_documents("data")
    if updated_docs:
        store.build_from_documents(updated_docs)
    else:
        # Save empty index if somehow all data is deleted
        import faiss
        store.index = faiss.IndexFlatL2(384) # Assuming all-MiniLM-L6-v2 dimensionality
        store.metadata = []
        store.save()
    rag_search.store.load()

class MetadataEntry(BaseModel):
    items: list[str]

@app.get("/api/metadata")
async def fetch_metadata():
    return get_metadata()

@app.post("/api/metadata/tribes")
async def add_tribe(entry: dict):
    new_tribe = entry.get("tribe")
    if not new_tribe:
        raise HTTPException(status_code=400, detail="Missing tribe")
    meta = get_metadata()
    if new_tribe not in meta["tribes"]:
        meta["tribes"].append(new_tribe)
        save_metadata(meta)
    return meta

@app.post("/api/metadata/categories")
async def add_category(entry: dict):
    new_category = entry.get("category")
    if not new_category:
        raise HTTPException(status_code=400, detail="Missing category")
    meta = get_metadata()
    if new_category not in meta["categories"]:
        item_slug = new_category.lower().replace(" ", "_")
        if item_slug not in meta["categories"]:
            meta["categories"].append(item_slug)
            save_metadata(meta)
    return meta

@app.get("/api/content")
async def get_all_content():
    return get_knowledge_data()

@app.post("/api/content")
async def add_content(entry: ContentEntry):
    data = get_knowledge_data()
    new_entry = {
        "id": str(uuid.uuid4()),
        "tribe": entry.tribe,
        "category": entry.category,
        "content": entry.content
    }
    data.append(new_entry)
    save_knowledge_data(data)
    rebuild_store()
    return {"message": "Content added successfully", "entry": new_entry}

@app.put("/api/content/{entry_id}")
async def update_content(entry_id: str, updated: ContentEntry):
    data = get_knowledge_data()
    for item in data:
        if item.get("id") == entry_id:
            item["tribe"] = updated.tribe
            item["category"] = updated.category
            item["content"] = updated.content
            save_knowledge_data(data)
            rebuild_store()
            return {"message": "Content updated successfully", "entry": item}
    raise HTTPException(status_code=404, detail="Content not found")

@app.delete("/api/content/{entry_id}")
async def delete_content(entry_id: str):
    data = get_knowledge_data()
    new_data = [item for item in data if item.get("id") != entry_id]
    if len(new_data) == len(data):
        raise HTTPException(status_code=404, detail="Content not found")
    save_knowledge_data(new_data)
    rebuild_store()
    return {"message": "Content deleted successfully"}


@app.get("/api/reports")
async def get_all_reports():
    return get_reports_data()

@app.post("/api/reports")
async def add_report(entry: ReportEntry):
    data = get_reports_data()
    from datetime import datetime
    new_entry = {
        "id": str(uuid.uuid4()),
        "user_id": entry.user_id,
        "reason": entry.reason,
        "details": entry.details,
        "message": entry.message,
        "status": "pending",
        "created_at": datetime.now().isoformat()
    }
    data.append(new_entry)
    save_reports_data(data)
    return {"message": "Report added successfully", "entry": new_entry}

@app.delete("/api/reports/{report_id}")
async def resolve_report(report_id: str):
    data = get_reports_data()
    new_data = [item for item in data if item.get("id") != report_id]
    if len(new_data) == len(data):
        raise HTTPException(status_code=404, detail="Report not found")
    save_reports_data(new_data)
    return {"message": "Report resolved successfully"}


# from src.data_loader import load_all_documents
# from src.vectorstore import FaissVectorStore
# from src.search import RAGSearch

# # Example usage
# if __name__ == "__main__":
    
#     docs = load_all_documents("data")
#     store = FaissVectorStore("faiss_store")
#     store.build_from_documents(docs)
#     store.load()
#     #print(store.query("What is attention mechanism?", top_k=3))
#     rag_search = RAGSearch()
#     query = "What are the proposed tools?"
#     summary = rag_search.search_and_summarize(query, top_k=3)
#     print("Summary:", summary)
#     print(docs)
