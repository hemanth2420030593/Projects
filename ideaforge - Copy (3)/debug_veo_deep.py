import os
import time
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

prompt = "Melting ice cream"

print("Finding Model...")
model_name = 'models/veo-2.0-generate-preview-001' # default
for m in client.models.list():
    if 'veo' in m.name.lower():
        model_name = m.name
        break
print(f"Using: {model_name}")

print("Calling generate_videos...")
try:
    op = client.models.generate_videos(
        model=model_name,
        prompt=prompt,
        config=types.GenerateVideosConfig(number_of_videos=1)
    )
    
    print("\n--- OPERATION INSPECTION ---")
    print(f"Type: {type(op)}")
    with open("veolog.txt", "w") as f:
        for item in dir(op):
            f.write(f"{item}\n")
    print("Methods written to veolog.txt")
    print(f"Dict: {op.__dict__ if hasattr(op, '__dict__') else 'No __dict__'}")
    
    # Check simple attributes
    print(f"Name: {getattr(op, 'name', 'N/A')}")
    print(f"Done: {getattr(op, 'done', 'N/A')}")
    print(f"Metadata: {getattr(op, 'metadata', 'N/A')}")
    
    # Check waiting methods
    if hasattr(op, 'result'):
        print(f"Result attr type: {type(op.result)}")
        
except Exception as e:
    print(f"Crash: {e}")
