from src.search import RAGSearch

print("Init RAGSearch")
rag = RAGSearch()
print("Searching")
try:
    res = rag.search_and_summarize("hello")
    print("Result:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
