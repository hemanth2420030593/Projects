import json
from agents.video_assembly_agent import video_assembly_agent

# Mock data pointing to assets we hopefully generated
mock_visual_assets = [
    {"shot_number": 1, "asset_path": "output/assets/shot_1.png"},
    {"shot_number": 2, "asset_path": "output/assets/shot_2.png"}
]

mock_audio_assets = [
    {"shot_number": 1, "audio_path": "output/audio/voice_1.mp3"},
    {"shot_number": 2, "audio_path": "output/audio/voice_2.mp3"}
]

# Ensure files exist (mocking if not for test)
import os
os.makedirs("output/assets", exist_ok=True)
os.makedirs("output/audio", exist_ok=True)

# Create dummy files if they don't exist
for item in mock_visual_assets:
    if not os.path.exists(item['asset_path']):
        print(f"Creating dummy image: {item['asset_path']}")
        # Create a red square with PIL
        from PIL import Image
        img = Image.new('RGB', (1920, 1080), color = 'red')
        img.save(item['asset_path'])

for item in mock_audio_assets:
    if not os.path.exists(item['audio_path']):
        print(f"Creating dummy audio: {item['audio_path']}")
        # This will fail in moviepy if invalid, so we rely on previous tests
        # ignoring for now, trusting moviepy or using a fallback text file rename? No.
        # Minimal empty mp3 or copy one?
        pass

print("Testing Video Assembly Agent...")
result = video_assembly_agent(mock_visual_assets, mock_audio_assets, "test_final.mp4")
print(json.dumps(result, indent=2))
