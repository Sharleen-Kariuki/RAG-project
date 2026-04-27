#DISCOVER,LOAD AND PROCESS DOCUMENTS FROM A DIRECTORY STRUCTURE 
from pathlib import Path
from typing import List, Any
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
import json
import os

def load_all_documents(data_dir: str) -> List[Any]:
    """
    Load content from knowledge.json and convert to LangChain document structure.
    Adds metadata: tribe, category, id.
    """
    data_path = Path(data_dir).resolve()
    knowledge_path = data_path / "knowledge.json"
    
    print(f"[DEBUG] Data path: {data_path}")
    documents = []

    if knowledge_path.exists():
        with open(knowledge_path, "r", encoding="utf-8") as f:
            entries = json.load(f)
            for entry in entries:
                doc = Document(page_content=entry.get("content", ""))
                doc.metadata["id"] = entry.get("id", "")
                doc.metadata["tribe"] = entry.get("tribe", "unknown")
                doc.metadata["category"] = entry.get("category", "")
                documents.append(doc)
        print(f"[DEBUG] Loaded {len(documents)} docs from {knowledge_path}")
    else:
        print(f"[DEBUG] No knowledge.json found at {knowledge_path}")

    print(f"[DEBUG] Total loaded documents before chunking: {len(documents)}")

    # Chunk documents
    chunked_docs = chunk_documents(documents)
    print(f"[DEBUG] Total chunked documents: {len(chunked_docs)}")
    return chunked_docs

def chunk_documents(docs: List[Any], chunk_size=1000, chunk_overlap=100) -> List[Any]:
    """
    Split documents into smaller chunks for retrieval.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ".", " ", ""]
    )
    chunked_docs = text_splitter.split_documents(docs)
    return chunked_docs

# Example usage
if __name__ == "__main__":
    docs = load_all_documents("data")
    print(f"Loaded {len(docs)} documents.")
    if docs:
        if len(docs) > 0:
            print("Example document text snippet:", docs[0].page_content[:500])
            print("Metadata:", docs[0].metadata)


# Example usage
if __name__ == "__main__":
    docs = load_all_documents("data")
    print(f"Loaded {len(docs)} documents.")
    if docs:
        print("Example document text snippet:", docs[0].page_content[:500])
        print("Metadata:", docs[0].metadata)
