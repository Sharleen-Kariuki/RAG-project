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
        summary = rag_search.search_and_summarize(query, top_k=5)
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
    source_url: str | None = None
    article_title: str | None = None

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
    data_path = os.path.join("data")
    data = []
    if not os.path.exists(data_path):
        return data
        
    from docx import Document as DocxDocument
    for tribe_item in os.listdir(data_path):
        tribe_dir = os.path.join(data_path, tribe_item)
        if not os.path.isdir(tribe_dir):
            continue
        tribe_name = tribe_item
        
        for category_item in os.listdir(tribe_dir):
            category_path = os.path.join(tribe_dir, category_item)
            
            # Handle legacy files in tribe folder
            if os.path.isfile(category_path) and category_item.endswith(".docx"):
                file = category_item
                category_name = file[:-5]
                article_title = "Standard"
                if "___" in category_name:
                    category_name, article_title = category_name.split("___", 1)
                
                try:
                    docx = DocxDocument(category_path)
                    content = "\n".join([para.text for para in docx.paragraphs])
                    data.append({
                        "id": f"{tribe_name}___{category_name}___{article_title}",
                        "tribe": tribe_name,
                        "category": category_name,
                        "article_title": article_title.replace("_", " "),
                        "content": content,
                        "source_url": ""
                    })
                except Exception as e:
                    print(f"Error reading {category_path}: {e}")
                    
            # Handle new folder structure: data/tribe/category/article.docx
            elif os.path.isdir(category_path):
                category_name = category_item
                for docx_file in os.listdir(category_path):
                    if not docx_file.endswith(".docx"):
                        continue
                    article_title = docx_file[:-5]
                    file_path = os.path.join(category_path, docx_file)
                    try:
                        docx = DocxDocument(file_path)
                        content = "\n".join([para.text for para in docx.paragraphs])
                        data.append({
                            "id": f"{tribe_name}___{category_name}___{article_title}",
                            "tribe": tribe_name,
                            "category": category_name,
                            "article_title": article_title.replace("_", " "),
                            "content": content,
                            "source_url": ""
                        })
                    except Exception as e:
                        print(f"Error reading {file_path}: {e}")
    return data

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
        store.index = faiss.IndexFlatL2(768) # paraphrase-multilingual-mpnet-base-v2 dimensionality
        store.metadata = []
        store.save()
    rag_search.vectorstore.load()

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

@app.delete("/api/metadata/tribes/{tribe}")
async def delete_tribe(tribe: str):
    meta = get_metadata()
    if tribe in meta["tribes"]:
        meta["tribes"].remove(tribe)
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

@app.delete("/api/metadata/categories/{category}")
async def delete_category(category: str):
    meta = get_metadata()
    if category in meta["categories"]:
        meta["categories"].remove(category)
        save_metadata(meta)
    return meta

@app.get("/api/content")
async def get_all_content():
    return get_knowledge_data()

@app.post("/api/content")
async def add_content(entry: ContentEntry):
    from docx import Document as DocxDocument
    import uuid
    tribe_dir = os.path.join("data", entry.tribe)
    category_dir = os.path.join(tribe_dir, entry.category)
    os.makedirs(category_dir, exist_ok=True)
    
    if entry.article_title:
        safe_title = "".join(c if c.isalnum() or c == " " else "_" for c in entry.article_title).replace(" ", "_")
        file_name = f"{safe_title}.docx"
    else:
        unique_id = str(uuid.uuid4())[:8]
        file_name = f"{unique_id}.docx"
        
    file_path = os.path.join(category_dir, file_name)
    
    docx = DocxDocument()
    for line in entry.content.split('\n'):
        docx.add_paragraph(line)
    docx.save(file_path)
        
    rebuild_store()
    return {"message": "Content added successfully"}

@app.put("/api/content/{entry_id}")
async def update_content(entry_id: str, updated: ContentEntry):
    from docx import Document as DocxDocument
    try:
        parts = entry_id.split("___")
        old_tribe = parts[0]
        old_category = parts[1]
        old_title = parts[2] if len(parts) > 2 else "Standard"
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid entry ID format")
        
    old_file_path = os.path.join("data", old_tribe, old_category, f"{old_title}.docx")
    legacy_old_file_path = os.path.join("data", old_tribe, f"{old_category}___{old_title}.docx" if old_title != "Standard" else f"{old_category}.docx")
    if os.path.exists(legacy_old_file_path) and not os.path.exists(old_file_path):
        old_file_path = legacy_old_file_path
    
    new_tribe_dir = os.path.join("data", updated.tribe)
    new_category_dir = os.path.join(new_tribe_dir, updated.category)
    os.makedirs(new_category_dir, exist_ok=True)
    
    safe_title = "".join(c if c.isalnum() or c == " " else "_" for c in (updated.article_title or "Standard")).replace(" ", "_")
    new_file_name = f"{safe_title}.docx"
    new_file_path = os.path.join(new_category_dir, new_file_name)
    
    docx = DocxDocument()
    for line in updated.content.split('\n'):
        docx.add_paragraph(line)
    docx.save(new_file_path)
    
    if old_file_path != new_file_path and os.path.exists(old_file_path):
        os.remove(old_file_path)
        
    rebuild_store()
    return {"message": "Content updated successfully"}

@app.delete("/api/content/{entry_id}")
async def delete_content(entry_id: str):
    try:
        parts = entry_id.split("___")
        tribe = parts[0]
        category = parts[1]
        title = parts[2] if len(parts) > 2 else "Standard"
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid entry ID format")
        
    file_path = os.path.join("data", tribe, category, f"{title}.docx")
    legacy_file_path = os.path.join("data", tribe, f"{category}___{title}.docx" if title != "Standard" else f"{category}.docx")
    if os.path.exists(legacy_file_path) and not os.path.exists(file_path):
        file_path = legacy_file_path
        
    if os.path.exists(file_path):
        os.remove(file_path)
        rebuild_store()
        return {"message": "Content deleted successfully"}
    raise HTTPException(status_code=404, detail="Content not found")


@app.post("/api/send-welcome-email")
async def send_welcome_email(request: Request):
    data = await request.json()
    email = data.get("email")
    first_name = data.get("first_name", "User")
    
    # In a production environment, you would integrate a real email provider here (e.g., SendGrid, Mailgun)
    print(f"==================================================")
    print(f"MOCK EMAIL SENT TO: {email}")
    print(f"SUBJECT: Welcome to Capsule - Your Journey Begins!")
    print(f"BODY:")
    print(f"Hello {first_name},")
    print(f"Welcome to Capsule! We are thrilled to have you join our community.")
    print(f"Dive into the rich heritage of African traditions, folklore, and history.")
    print(f"Best regards,\nThe Capsule Team")
    print(f"==================================================")
    
    return {"message": "Welcome email sent successfully."}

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

@app.post("/api/reports/{report_id}/resolve")
async def resolve_report(report_id: str):
    data = get_reports_data()
    found = False
    for item in data:
        if item.get("id") == report_id:
            item["status"] = "resolved"
            found = True
            break
    
    if not found:
        raise HTTPException(status_code=404, detail="Report not found")
    
    save_reports_data(data)
    return {"message": "Report marked as resolved successfully"}

@app.delete("/api/reports/{report_id}")
async def delete_report(report_id: str):
    data = get_reports_data()
    new_data = [item for item in data if item.get("id") != report_id]
    if len(new_data) == len(data):
        raise HTTPException(status_code=404, detail="Report not found")
    save_reports_data(new_data)
    return {"message": "Report deleted successfully"}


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
