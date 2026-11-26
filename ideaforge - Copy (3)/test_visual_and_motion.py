import os
from agents.asset_gen_agent import asset_gen_agent
from agents.video_assembly_agent import video_assembly_agent
from agents.audio_agent import audio_agent
import asyncio

# Mock Package looking for "Hollywood" results
mock_package = {
    "slides": [
        {
            "slide_number": 1,
            "title": "The Conflict",
            "purpose": "Establish high stakes",
            "on_screen_text": "Sector 7 Under Attack",
            "visual_design": "A futuristic space battle, massive capital ships firing lasers, explosions in space, debris field, cinematic lighting.",
            "narration": "In the year 3000, the galaxy is at war. Sector 7 serves as the last bastion of hope."
        }
    ]
}

async def run_test():
    print("--- 1. Generating Assets (Testing Hollywood Prompts) ---")
    # This is blocking/sync
    visual_assets = asset_gen_agent(mock_package)
    print(f"✅ Assets Generated: {len(visual_assets['image_assets'])}")
    print(f"Path: {visual_assets['image_assets'][0]['image_path']}")
    
    print("--- 2. Generating Audio ---")
    audio_assets = await audio_agent(mock_package)
    
    print("--- 3. Assembling Video (Testing Dynamic Motion) ---")
    project_data = {
        "image_assets": visual_assets["image_assets"],
        "audio_assets": audio_assets["audio_assets"]
    }
    
    output_path = video_assembly_agent(project_data, mock_package)
    print(f"✅ FINAL VIDEO: {output_path}")

if __name__ == "__main__":
    asyncio.run(run_test())
