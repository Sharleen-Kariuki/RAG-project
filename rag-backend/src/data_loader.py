#DISCOVER,LOAD AND PROCESS DOCUMENTS FROM A DIRECTORY STRUCTURE 
from pathlib import Path
from typing import List, Any
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
import json
import os

def load_all_documents(data_dir: str) -> List[Any]:
    """
    Load content from .docx files inside tribe folders and convert to LangChain document structure.
    Adds metadata: tribe, category, id.
    """
    data_path = Path(data_dir).resolve()
    print(f"[DEBUG] Data path: {data_path}")
    documents = []
    
    from docx import Document as DocxDocument

    if data_path.exists():
        for tribe_dir in data_path.iterdir():
            if tribe_dir.is_dir():
                tribe_name = tribe_dir.name
                for path in tribe_dir.rglob("*.docx"):
                    if not path.is_file():
                        continue
                        
                    # Handle new structure: data/tribe/category/article.docx
                    if path.parent != tribe_dir:
                        category_name = path.parent.name
                        article_title = path.stem
                    # Handle legacy structure: data/tribe/category___article.docx
                    else:
                        stem = path.stem
                        if "___" in stem:
                            category_name, article_title = stem.split("___", 1)
                        else:
                            category_name = stem
                            article_title = "Standard"
                            
                    try:
                        docx = DocxDocument(path)
                        content = "\n".join([para.text for para in docx.paragraphs])
                        if content.strip():
                            doc = Document(page_content=content)
                            doc.metadata["id"] = f"{tribe_name}___{category_name}___{article_title}"
                            doc.metadata["tribe"] = tribe_name
                            doc.metadata["category"] = category_name
                            doc.metadata["article_title"] = article_title.replace("_", " ")
                            doc.metadata["source_url"] = ""
                            documents.append(doc)
                    except Exception as e:
                        print(f"[ERROR] Loading {docx_file}: {e}")
        print(f"[DEBUG] Loaded {len(documents)} docs from .docx files in {data_path}")
    else:
        print(f"[DEBUG] No data directory found at {data_path}")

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
