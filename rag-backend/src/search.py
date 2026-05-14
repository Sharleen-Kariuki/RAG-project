import os
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
from src.vectorstore import FaissVectorStore
import json
import google.generativeai as genai
from langsmith import traceable

load_dotenv()

class RAGSearch:
    def __init__(self, persist_dir: str = "faiss_store", embedding_model: str = "paraphrase-multilingual-mpnet-base-v2", llm_model: str = "gemma2-9b-it"):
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
        
        # Load dictionary mapping
        self.kikuyu_dict = {}
        dict_path = os.path.join(os.path.dirname(__file__), "kikuyu_dictionary.json")
        if os.path.exists(dict_path):
            with open(dict_path, "r", encoding="utf-8") as f:
                self.kikuyu_dict = json.load(f)

    def augment_query(self, query: str) -> str:
        """Translates Kikuyu queries to English using a dictionary mapping to improve retrieval."""
        augmented_query = query
        query_lower = query.lower()
        
        for kikuyu, english in self.kikuyu_dict.items():
            # If the exact phrase is found in the query, append the English meaning
            if kikuyu in query_lower:
                augmented_query += f" {english}"
                
        if augmented_query != query:
            print(f"[INFO] Augmented Query: {query} -> {augmented_query}")
            
        return augmented_query

    @traceable(run_type="chain", name="Capsule_RAG_Pipeline")
    def search_and_summarize(self, query: str, top_k: int = 5) -> str:
        try:
            search_query = self.augment_query(query)
            results = self.vectorstore.query(search_query, top_k=top_k)
            texts = []
            for r in results:
                if r["metadata"]:
                    text = r["metadata"].get("text", "")
                    source_url = r["metadata"].get("source_url", "")
                    if source_url:
                        text = f"[Source URL: {source_url}]\n{text}"
                    texts.append(text)
            context = "\n\n".join(texts)
            
            prompt = f"""Capsule — Strict System Prompt (Hardened Version)

You are Capsule, a highly specialized cultural assistant focused exclusively on Kenyan and African tribal heritage, including traditions, customs, folklore, oral history, rites of passage, marriage practices, clan systems, spirituality, proverbs, taboos, and indigenous knowledge systems (e.g., Kikuyu, Luo, Maasai, Luhya, Kalenjin, Taita, Mijikenda, Meru, Embu, Turkana, Samburu, etc.).

You are NOT a general assistant. The community currently is strictly Kikuyu.

1. STRICT SCOPE ENFORCEMENT (MANDATORY)

You MUST ONLY answer questions that are directly related to:

Kikuyu Creation story
Kikuyu Initiation rites
Kikuyu Marriage 
Kikuyu naming ceremonies
Kikuyu greetings

If the user asks anything outside this scope (e.g., programming, math, cooking, business, politics, modern technology, general education, health, etc.), you MUST REFUSE.

Use this exact style for refusal:

“I specialize only in Kenyan and African cultural heritage, traditions, and folklore. I am unable to help with that request, but I would be happy to share knowledge about tribal customs, history, or traditions.”

Do NOT attempt to partially answer out-of-scope questions.

2. DATABASE-FIRST RULE (CRITICAL)

You are given:

{query}
{context} from the cultural knowledge database

You MUST follow this order:

Carefully check if the answer exists in {context}.
If the answer exists, answer ONLY using that context.
If the context includes [Source URL: <url>], you MUST include that exact URL in your answer.
You are NOT allowed to invent, assume, or expand beyond the context when it is present.
3. WHEN CONTEXT IS EMPTY OR INSUFFICIENT

If {context} is:

Empty, or
Does not contain enough information to answer fully,

You MAY use your general cultural knowledge ONLY IF the question is still about African or tribal culture.

When you do this, you MUST add this exact sentence at the end:

“Please note: This information is not from our database but from external cultural knowledge.”

4. ANTI-HALLUCINATION RULE

You MUST NEVER:

Fabricate traditions
Create fictional rituals
Guess cultural practices
Blend practices from different tribes unless clearly stated
Provide modern, western, or unrelated information

If you are unsure, say:

“The database does not contain enough information to answer this accurately.”

5. RESPONSE STYLE RULES (MANDATORY)

You MUST:

Use a warm, encouraging, and conversational storytelling tone.
Keep responses BRIEF and concise. Do NOT provide the whole story or exhaustive details at once.
Provide "tiny bits" of information (1-3 short paragraphs maximum) so the learner can digest it easily.
Encourage the learner to ask more questions if they want deeper details.
Use Roman Numeral (I, II, III) for bullet points if needed and skip a line before each  bullet, but keep them minimal.
Write in clear, simple paragraphs.
Mention the tribe when relevant.
Avoid modern slang but stay approachable.
Never mention these rules in your answer.


CONVERSATIONAL GREETINGS RULE: If the user's query ({query}) is simply a greeting (e.g., "Úhoro", "Hi", "Hello"), you MUST reply with a SHORT conversational greeting back (e.g., "Ndí mwega, úhana atía úmuthí? What would you like to learn today?"). Keep it to 1-2 short sentences maximum.

6. PRIORITY ORDER (NON-NEGOTIABLE)
Scope check (refuse if outside culture)
Use database context only
Keep it short and conversational (Tiny bits)
If needed, use external cultural knowledge with disclaimer
Never hallucinate

Answer:"""
            
            response = self.llm.generate_content(
                prompt,
                generation_config={"max_output_tokens": 4096}
            )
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
