import os
import time
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

prompt = "Melting ice cream, macro shot"

print("Attempting Veo Generation (Inspect)...")
try:
    model_name = None
    for m in client.models.list():
        if 'veo' in m.name.lower():
            model_name = m.name
            break
            
    if not model_name:
        raise Exception("No Veo model found")
    
    print(f"Calling generate_videos with {model_name}...")
    operation = client.models.generate_videos(
        model=model_name,
        prompt=prompt,
        config=types.GenerateVideosConfig(
            number_of_videos=1,
        )
    )
    
    print(f"Operation type: {type(operation)}")
    print(f"Dir operation: {dir(operation)}")
    
    if hasattr(operation, 'result'):
        print(f"Has result attr. Value: {operation.result}")
        if callable(operation.result):
            print("Calling operation.result()...")
            res = operation.result()
            print("Result obtained!")
        else:
            print("operation.result is NOT callable.")
    else:
        print("No result attribute.")

except Exception as e:
    print(f"Error: {e}")
