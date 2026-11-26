import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

class ImagePrompt(BaseModel):
    shot_number: int
    optimized_prompt: str = Field(description="Highly detailed, negative-prompted, style-enriched prompt for video generation")
    negative_prompt: str = Field(description="What to avoid (e.g. 'blurry, distorted, text')")

class VisualPlan(BaseModel):
    prompts: list[ImagePrompt]

def visual_agent(script_data: dict, visual_style: str) -> dict:
    """
    Takes the script and visual style and generates optimized video prompts.
    """
    
    sys_instruction = f"""
    You are a prompt engineer for state-of-the-art Text-to-Video models (like Sora, Veo, Imagen Video).
    Your goal is to take a shot description and convert it into a perfect prompt.
    
    Target Style: {visual_style}
    
    Rules:
    - Include camera angles, lighting, texture, and motion details.
    - Use the provided Visual Style to ensure consistency.
    - Output a JSON list of prompts matching the shots.
    """

    prompt = f"Generate video prompts for these shots:\n{json.dumps(script_data, indent=2)}"

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruction,
                response_mime_type="application/json",
                response_schema=VisualPlan
            )
        )
        
        if response.text:
            return json.loads(response.text)
        else:
            return {"error": "No content generated"}
            
    except Exception as e:
        return {"error": str(e)}
