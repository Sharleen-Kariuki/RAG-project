# RAG

Initialize python
uv init

Add the venv folder by
uv venv

Activate the virtual environment by
.venv\Scripts\activate  

 Install the dependencies by
uv add -r requirements.txt

To be able to work along the Jupyter Notebook
uv add ipykernel

To run app
python app.py

To connect the backend and the frontend to work together
uvicorn app:app --reload
