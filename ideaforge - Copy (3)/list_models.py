import os
from google import genai
from dotenv import load_dotenv

load_dotenv(override=True)

try:
    client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))
    # The new SDK might use a different way to list models, checking valid options
    # Often it is client.models.list()
    print("Listing VIDEO models:")
    for m in client.models.list():
        if 'video' in m.name.lower() or 'veo' in m.name.lower():
            print(f"- {m.name}")

except Exception as e:
    print(f"Error listing models: {e}")
