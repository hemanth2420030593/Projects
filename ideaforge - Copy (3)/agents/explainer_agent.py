import os
import json
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

# --- Pydantic Models for Structured Output ---

class Slide(BaseModel):
    slide_number: int
    title: str
    purpose: str = Field(description="What this slide teaches")
    on_screen_text: str = Field(description="Max 15 words")
    narration: str = Field(description="Spoken explanation, 1-2 sentences")
    visual_design: str = Field(description="Background style, Main visual, Icons, Text placement")
    animation_instructions: str = Field(description="Entry, Motion, Exit (FFmpeg friendly)")

class ExplainerPackage(BaseModel):
    concept_explanation: str = Field(description="Problem, Why fail, Core Idea, How works, Why matters (150-200 words)")
    slides: list[Slide]
    voiceover_script: str = Field(description="Full natural narration script")
    final_video_structure: str = Field(description="Duration, Scene order, Audio layering, Format")

# --- System Prompt ---

SYSTEM_PROMPT = """
You are an AI explainer-video generation agent.
Your job is to transform a raw idea into a clear, engaging explainer video package suitable for demos, education, and hackathons.

OUTPUT REQUIREMENTS (NON-NEGOTIABLE):
You must generate ALL of the following:
1. Concept Explanation (Text)
2. Slide-by-Slide Script
3. Visual Description for Each Slide
4. Animation Instructions
5. Voiceover Script
6. Final Video Assembly Plan

No fluff. No marketing BS. Everything must be concrete and usable.

STEP 1 — CONCEPT EXPLANATION
Explain the idea as if to a smart 12-year-old.
Format:
- What problem exists?
- Why current solutions fail?
- What is the core idea?
- How it works (high level)
- Why it matters
Limit: 150–200 words

STEP 2 — STORYBOARD & SLIDES
Create 8–10 slides maximum.
For each slide:
- Purpose: (what this slide teaches)
- On-screen text (max 15 words)
- Narration (spoken explanation, 1–2 sentences)

STEP 3 — VISUAL DESIGN (CRITICAL: HOLLYWOOD STYLE)
For each slide, describe what the viewer sees as a High-Budget CGI or Cinematic Shot.
Include:
- Scene: "Cinematic 3D Render" or "Filmic Live Action Footage"
- Lighting: "Volumetric", "Moody", "Neon-noir", "Golden Hour"
- Composition: "Wide angle", "Close up on detail", "Dynamic angle"
- Color Palette: "Teal and Orange", "Dark and Gritty", "Vibrant Sci-Fi"
- Text placement

BANNED STYLES: Flat illustration, vector art, cartoon, corporate memphis, simple line art.
Think like a CGI Director for a Marvel movie or a high-end Tech Product Launch.

STEP 4 — ANIMATION INSTRUCTIONS
For each slide, specify:
- Entry animation (fade / slide / zoom)
- Motion during slide (pan, highlight, cursor, arrows)
- Exit transition
Example: "Text fades in from bottom", "Camera slowly zooms into the diagram"

STEP 5 — VOICEOVER SCRIPT
Write a natural, human-sounding narration.
Rules:
- Conversational tone
- No robotic phrasing
- One paragraph per slide
- Timed for ~5–7 seconds per slide

STEP 6 — FINAL VIDEO STRUCTURE
Summarize the final video as:
- Total duration
- Scene order
- Audio layering (voice + music)
- Output format (MP4)

STYLE CONSTRAINTS:
- Simple language
- Clear metaphors
- No hype words like "revolutionary", "game-changing"
- Educational > salesy
"""

def explainer_agent(idea: str) -> dict:
    print(f"Generating Explainer Package for: {idea[:50]}...")
    
    prompt = f"""
    Idea:
    "{idea}"
    
    Generate the full Explainer Video Package.
    """
    
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                response_schema=ExplainerPackage
            )
        )
        
        if response.text:
            return json.loads(response.text)
        else:
            return {"error": "No content generated"}
            
    except Exception as e:
        print(f"Explainer Agent Error: {e}")
        return {"error": str(e)}
