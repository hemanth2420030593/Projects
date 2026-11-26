import json
from agents.visual_agent import visual_agent

# Mock script data
mock_script = {
    "title": "Apple 16 Cinematic",
    "shots": [
        {
            "scene_number": 1,
            "visual_description": "Close up of iPhone 16 lens, metallic texture, light glinting off the rim.",
            "duration_sec": 3
        },
        {
            "scene_number": 2,
            "visual_description": "Slow motion skater jumping, low angle, sunset lighting.",
            "duration_sec": 4
        }
    ]
}

style = "Cinematic, Photorealistic, 8k, Apple Ad Style"

print("Testing Visual Agent...")
result = visual_agent(mock_script, style)
print(json.dumps(result, indent=2))
