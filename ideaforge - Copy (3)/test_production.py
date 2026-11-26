import asyncio
import os
from agents.asset_gen_agent import asset_gen_agent
from agents.audio_agent import audio_agent
from agents.video_assembly_agent import video_assembly_agent

# Mock Data
mock_package = {
    "slides": [
        {
            "slide_number": 1,
            "title": "Problem",
            "purpose": "Show the problem",
            "on_screen_text": "Slow Video Gen?",
            "visual_design": "A clock melting, surreal style, dark background",
            "narration": "Are you tired of waiting forever for your videos to render?"
        },
        {
            "slide_number": 2,
            "title": "Solution",
            "purpose": "Show the solution",
            "on_screen_text": "IdeaForge is Fast.",
            "visual_design": "A rocket ship launching into space, neon colors",
            "narration": "IdeaForge speeds up the process by using smart slide animation."
        }
    ]
}

async def text_pipeline():
    print("--- Testing Asset Gen ---")
    # visual_assets = asset_gen_agent(mock_package) # This is sync
    # print(f"Visuals: {visual_assets}")
    
    # Mock visuals to save time/cost if just testing assembly
    # But user complained about time, so let's test asset gen speed too?
    # No, let's assume asset gen works (it's just API calls).
    # Let's test ASSEMBLY specifically, as MoviePy + TextClip is the likely blocker.
    
    # Create dummy images if not exist
    os.makedirs("output/assets", exist_ok=True)
    import textwrap
    from PIL import Image, ImageDraw
    
    # Create simple dummy images
    img_paths = []
    for i in range(1, 3):
        path = f"output/assets/test_slide_{i}.png"
        img = Image.new('RGB', (1920, 1080), color = (73, 109, 137))
        d = ImageDraw.Draw(img)
        d.text((10,10), f"Slide {i}", fill=(255,255,0))
        img.save(path)
        img_paths.append({"slide_number": i, "image_path": path})

    visual_assets = {"image_assets": img_paths}

    print("--- Testing Audio Gen ---")
    audio_assets = await audio_agent(mock_package)
    print(f"Audio: {audio_assets}")
    
    print("--- Testing Assembly ---")
    project_data = {
        "image_assets": visual_assets["image_assets"],
        "audio_assets": audio_assets["audio_assets"]
    }
    
    final = video_assembly_agent(project_data, mock_package)
    print(f"Final Video: {final}")

if __name__ == "__main__":
    asyncio.run(text_pipeline())
