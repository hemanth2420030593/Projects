import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

class Shot(BaseModel):
    scene_number: int
    visual_description: str = Field(description="Detailed visual description for video generation prompt (e.g. 'Close up of a coffee cup with steam rising')")
    audio_voiceover: str = Field(description="Exact spoken words for the narrator")
    duration_sec: float = Field(description="Duration of the shot in seconds")
    camera_movement: str = Field(description="Camera movement instructions (e.g. 'Slow pan right', 'Zoom in')")

class VideoScript(BaseModel):
    title: str
    shots: list[Shot]
    background_music_prompt: str = Field(description="Prompt for generating background music")

def script_agent(idea_data: dict) -> dict:
    """
    Takes the structured idea blueprint and generates a shot-by-shot script.
    """
    
    sys_instruction = """
    You are an Expert Video Director and Screenwriter.
    Your goal is to turn a high-level product idea into a concrete production script.
    
    The output must be a JSON object (VideoScript) containing a list of Shots.
    For each shot:
    - visual_description: Must be highly descriptive and visual, ready for a text-to-video AI.
    - duration_sec: Keep shots between 2 and 5 seconds for better engagement.
    - audio_voiceover: Write a compelling script.
    """

    prompt = f"Create a video script for the following idea:\n{json.dumps(idea_data, indent=2)}"

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruction,
                response_mime_type="application/json",
                response_schema=VideoScript
            )
        )
        
        if response.text:
            return json.loads(response.text)
        else:
            return {"error": "No content generated"}
            
    except Exception as e:
        return {"error": str(e)}
