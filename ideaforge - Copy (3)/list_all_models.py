import os
from google import genai
from dotenv import load_dotenv

load_dotenv(override=True)

try:
    client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))
    print("Listing ALL models:")
    for m in client.models.list():
        print(f"- {m.name}")

except Exception as e:
    print(f"Error listing models: {e}")
