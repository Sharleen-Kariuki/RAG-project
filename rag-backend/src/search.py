import os
from dotenv import load_dotenv
from src.vectorstore import FaissVectorStore
import google.generativeai as genai

load_dotenv()

class RAGSearch:
    def __init__(self, persist_dir: str = "faiss_store", embedding_model: str = "all-MiniLM-L6-v2", llm_model: str = "gemma2-9b-it"):
        self.vectorstore = FaissVectorStore(persist_dir, embedding_model)
        # Load or build vectorstore
        faiss_path = os.path.join(persist_dir, "faiss.index")
        meta_path = os.path.join(persist_dir, "metadata.pkl")
        if not (os.path.exists(faiss_path) and os.path.exists(meta_path)):
            from data_loader import load_all_documents
            docs = load_all_documents("data")
            self.vectorstore.build_from_documents(docs)
        else:
            self.vectorstore.load()
        gemini_api_key = os.getenv("GOOGLE_API_KEY")
        genai.configure(api_key=gemini_api_key)
        self.llm = genai.GenerativeModel("gemini-2.5-flash")
        print(f"[INFO] Gemini LLM initialized:gemini-2.5-flash")

    def search_and_summarize(self, query: str, top_k: int = 5) -> str:
        try:
            results = self.vectorstore.query(query, top_k=top_k)
            texts = [r["metadata"].get("text", "") for r in results if r["metadata"]]
            context = "\n\n".join(texts)
            
            prompt = f"""You are Culture AI, an expert cultural assistant focusing on Kenyan and African tribal heritage (e.g., Kikuyu, Luo, Maasai, etc.), traditions, folklore, and history. The user's query is: '{query}'.

Context from our database:
{context if context else "(No relevant information found in the database)"}

Important rules:
1. SECURITY & SCOPE: If the user's query is completely unrelated to culture, heritage, traditions, or folklore (for example, general questions like "how do I cook fish?", "what is math?", or "write a python script"), you MUST refuse to answer. Instead, politely and in a user-friendly manner guide them back to the relevant platform content. For example: "I specialize in cultural heritage, folklore, and traditions! I cannot help with that query, but I would love to tell you about Kikuyu history or other tribal traditions."
2. Answer the query primarily relying on the context provided above.
3. If the context does not contain the answer, you are allowed to fall back on your external/general knowledge ONLY IF it is related to culture and traditions.
4. HOWEVER, if you rely on external knowledge, you MUST explicitly state at the end of your response: "Please note: This information is not from our database but from an external site/general knowledge."

Answer:"""
            
            response = self.llm.generate_content(prompt)
            return response.text
        except Exception as e:
            error_msg = str(e).lower()
            if "quota" in error_msg or "429" in error_msg or "exhausted" in error_msg or "token" in error_msg or "limit" in error_msg:
                return "Sorry, we have reached our AI token limits for now. Please try again later."
            elif "network" in error_msg or "connection" in error_msg or "unavailable" in error_msg or "timeout" in error_msg or "internet" in error_msg or "resolvehost" in error_msg:
                return "Unable to generate a response due to an internet connection issue. Please check your network and try again."
            else:
                return f"An unexpected error occurred while communicating with the AI service: {str(e)}"

# Example usage
if __name__ == "__main__":
    rag_search = RAGSearch()
    query = "What is attention mechanism?"
    summary = rag_search.search_and_summarize(query, top_k=3)
    print("Summary:", summary)
