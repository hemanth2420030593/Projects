import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

class IdeaBlueprint(BaseModel):
    title: str = Field(description="The catchy title of the project/video")
    tagline: str = Field(description="A short, punchy tagline")
    target_audience: str = Field(description="Who is this for?")
    core_value_proposition: str = Field(description="The main problem solved and the solution offered")
    visual_style: str = Field(description="Detailed visual style, e.g., 'Cinematic, Cyberpunk, Apple-style minimal, etc.'")
    audio_mood: str = Field(description="The mood of the background music and voiceover, e.g., 'Upbeat, Corporate, Deep & Serious'")
    key_scenes: list[str] = Field(description="A list of 5-7 distinct high-level scenes descriptions")

def idea_agent(prompt: str) -> dict:
    """
    Analyzes the user's raw idea and transforms it into a structured
    blueprint for a video prototype.
    """
    
    sys_instruction = """
    You are the Lead Creative Director of 'IdeaForge Vision AI'. 
    Your goal is to take a raw, sometimes vague user idea and expand it into a concrete, 
    visually stunning product vision.
    
    You must output a strictly structured JSON object (IdeaBlueprint).
    Focus on "Show, Don't Tell". Make the visual style descriptors extremely vivid as they will be used for video generation prompts later.
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruction,
                response_mime_type="application/json",
                response_schema=IdeaBlueprint
            )
        )
        
        # Parse the JSON string from the response
        if response.text:
            return json.loads(response.text)
        else:
            return {"error": "No content generated"}
            
    except Exception as e:
        error_msg = f"Error: {str(e)}"
        try:
            # Fallback: list models to debug
            models = list(client.models.list())
            model_names = [m.name for m in models]
            error_msg += f"\nAvailable models: {model_names}"
        except Exception as list_e:
            error_msg += f"\nCould not list models: {str(list_e)}"
        
        return {"error": error_msg}

