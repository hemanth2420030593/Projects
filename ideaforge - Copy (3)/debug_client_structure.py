import os
from google import genai
from dotenv import load_dotenv
load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

with open("clientlog.txt", "w") as f:
    f.write(f"Client: {dir(client)}\n")
    if hasattr(client, 'operations'):
        f.write(f"Ops: {dir(client.operations)}\n")
    if hasattr(client, 'models'):
        f.write(f"Models: {dir(client.models)}\n")
    if hasattr(client, 'lro'):
        f.write(f"LRO: {dir(client.lro)}\n")
