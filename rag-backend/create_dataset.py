import os
from dotenv import load_dotenv
from langsmith import Client

# Load environment variables (your LANGCHAIN_API_KEY)
load_dotenv()

client = Client()

dataset_name = "Kikuyu Culture QA Evaluation"

# Create the dataset
dataset = client.create_dataset(
    dataset_name=dataset_name,
    description="A gold-standard dataset for evaluating RAG accuracy on Kikuyu traditions, rites of passage, and folklore.",
)

# Define the examples (Input Query -> Expected Output)
qa_pairs = [
    {
        "input": {"query": "How are children named in the Kikuyu tradition?"},
        "output": {"expected_answer": "The first born son is named after his paternal grandfather. The second son is named after the maternal grandfather. The third son is named after his oldest paternal uncle. The fourth son is named after the oldest maternal uncle. The girls are named using the exact same system, and no one can be skipped."}
    },
    {
        "input": {"query": "Who is the supreme being in Kikuyu tradition and where does he live?"},
        "output": {"expected_answer": "The supreme being is Ngai, which means 'one creator God'. He is believed to live on Mount Kenya (Kirinyaga)."}
    },
    {
        "input": {"query": "How many daughters did Gikuyu and Mumbi have?"},
        "output": {"expected_answer": "Gikuyu and Mumbi were blessed with exactly nine daughters: Wanjirũ, Wambũi, Njeri, Wanjikũ, Nyambũra, Wairimũ, Waithĩra, Wangarĩ, and Wangũi. They had no sons."}
    },
    {
        "input": {"query": "What is the proper traditional greeting for a mother?"},
        "output": {"expected_answer": "A woman who is the approximate age of your mother is addressed as 'Maitū'. The proper greeting to her is 'Wakīa Maitū' (Hail! my mother!)."}
    },
    {
        "input": {"query": "How did a junior warrior become a senior warrior in ancient times?"},
        "output": {"expected_answer": "A junior warrior was elevated to senior status through an elaborate ceremony where the young man was shaven clean for the last time by his mother. Only after this elevation was he allowed to marry."}
    },
    {
        "input": {"query": "What happened under the mugumo tree when Gikuyu's daughters were ready to marry?"},
        "output": {"expected_answer": "Gikuyu prayed and offered a sacrifice to Ngai under a sacred mugumo (wild fig) tree. The very next day, they found nine men under the tree who married the daughters, becoming the ancestors of the nine Kikuyu clans."}
    },
    {
        "input": {"query": "How do co-wives traditionally greet each other?"},
        "output": {"expected_answer": "Because co-wives are traditionally seen as jealous of each other, they greet each other with 'Wakīa Kairu!', which literally means 'Hail! My Jealousy!'."}
    }
]

# Upload to Langsmith
for pair in qa_pairs:
    client.create_example(
        inputs=pair["input"],
        outputs=pair["output"],
        dataset_id=dataset.id,
    )

print(f"Successfully uploaded {len(qa_pairs)} examples to LangSmith dataset: '{dataset_name}'")
