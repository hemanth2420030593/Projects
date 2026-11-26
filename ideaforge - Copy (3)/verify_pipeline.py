import asyncio
import os
import json
from agents.asset_gen_agent import asset_gen_agent
from agents.audio_agent import audio_agent
from agents.video_assembly_agent import video_assembly_agent

# Mock Explainer Package (What the Explainer Agent would output)
MOCK_PKG = {
    "concept_explanation": "Test Concept",
    "slides": [
        {
            "slide_number": 1,
            "title": "The Problem",
            "purpose": "Define the issue",
            "on_screen_text": "Too Much Noise",
            "visual_design": "A chaotic abstract wave of sound, dark background, neon red lines.",
            "narration": "In today's world, we are bombarded with too much information."
        },
        {
            "slide_number": 2,
            "title": "The Solution",
            "purpose": "Introduce the fix",
            "on_screen_text": "AI Filter",
            "visual_design": "A clean, glowing blue shield blocking the noise, minimal style.",
            "narration": "Our AI filter cuts through the noise to bring you clarity."
        }
    ],
    "voiceover_script": "Full script text...",
    "final_video_structure": "Simple sequence"
}

async def run_test():
    print("🔍 DIAGNOSTIC: Starting Pipeline Test...")
    
    # 1. Test Asset Gen
    print("------------------------------------------------")
    print("Step 1: Testing Asset Generation (Imagen 3)...")
    try:
        visuals = asset_gen_agent(MOCK_PKG)
        print(f"✅ Visuals Generated: {len(visuals['image_assets'])} images")
        print(json.dumps(visuals, indent=2))
        
        # Verify files exist
        for img in visuals['image_assets']:
            if not os.path.exists(img['image_path']):
                print(f"❌ ERROR: File missing: {img['image_path']}")
                return
    except Exception as e:
        print(f"❌ CRITICAL ERROR in Asset Gen: {e}")
        import traceback
        traceback.print_exc()
        return

    # 2. Test Audio Gen
    print("------------------------------------------------")
    print("Step 2: Testing Audio Generation (Edge TTS)...")
    try:
        # Check if audio agent handles the dict structure correctly
        # It expects the whole package with 'slides' logic inside
        audio_res = await audio_agent(MOCK_PKG)
        print(f"✅ Audio Generated: {len(audio_res['audio_assets'])} clips")
        print(json.dumps(audio_res, indent=2))
        
        for aud in audio_res['audio_assets']:
            if not os.path.exists(aud['audio_path']):
                print(f"❌ ERROR: File missing: {aud['audio_path']}")
                return
    except Exception as e:
        print(f"❌ CRITICAL ERROR in Audio Gen: {e}")
        import traceback
        traceback.print_exc()
        return

    # 3. Test Assembly
    print("------------------------------------------------")
    print("Step 3: Testing Video Assembly (MoviePy + Pillow)...")
    try:
        project_data = {
            "image_assets": visuals["image_assets"],
            "audio_assets": audio_res["audio_assets"]
        }
        
        final_path = video_assembly_agent(project_data, MOCK_PKG)
        print(f"✅ Final Video Path: {final_path}")
        
        if os.path.exists(final_path):
            print(f"🎉 SUCCESS! Video file size: {os.path.getsize(final_path)} bytes")
        else:
            print("❌ FAILURE: Video file was not created.")
            
    except Exception as e:
        print(f"❌ CRITICAL ERROR in Assembly: {e}")
        import traceback
        traceback.print_exc()
        return

if __name__ == "__main__":
    asyncio.run(run_test())
