import os
import traceback
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

prompt = "Cyberpunk street city, neon lights, minimal movement"

print("Attempting Veo Generation...")
try:
    # Find model
    model_name = None
    for m in client.models.list():
        if 'veo' in m.name.lower():
            model_name = m.name
            print(f"Found model: {model_name}")
            break
            
    if not model_name:
        print("No Veo model found")
        exit()

    response = client.models.generate_videos(
        model=model_name,
        prompt=prompt,
        config=types.GenerateVideosConfig(
            number_of_videos=1,
        )
    )
    print("Success!")
except Exception:
    traceback.print_exc()
