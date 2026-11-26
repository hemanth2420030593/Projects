import os
from google import genai
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

print("Dir of client.models:")
print(dir(client.models))

try:
    print("\nAttempting to find image generation methods:")
    # Some SDKs use client.imagen.generate_images or similar
    if hasattr(client, 'imagen'):
        print("client.imagen exists")
        print(dir(client.imagen))
    else:
        print("client.imagen DOES NOT exist")
        
except Exception as e:
    print(e)
