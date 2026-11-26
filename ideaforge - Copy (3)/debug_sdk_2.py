import os
import pprint
from google import genai
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

methods = [m for m in dir(client.models) if not m.startswith('_')]
print("Methods on client.models:")
pprint.pprint(methods)
