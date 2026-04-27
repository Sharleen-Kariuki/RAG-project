import requests

try:
    res = requests.post("http://127.0.0.1:8000/ask", json={"query": "hello"})
    print("STATUS:", res.status_code)
    print("TEXT:", res.text)
except Exception as e:
    print("ERROR:", e)
