import json
from agents.script_agent import script_agent

# Mock idea data (simulating output from idea_agent)
mock_idea = {
    "title": "Apple 16 Cinematic",
    "tagline": "Capture the Moment.",
    "target_audience": "Tech enthusiasts, creators",
    "core_value_proposition": "Slow motion video capabilities of iPhone 16",
    "visual_style": "Sleek, minimal, high contrast, slow motion usage",
    "audio_mood": "Deep, inspiring, minimal beat",
    "key_scenes": [
        "iPhone 16 lens close up",
        "User skating in slow motion",
        "Raindrops falling in high detail",
        "Sunset timelapse",
        "End card with logo"
    ]
}

print("Testing Script Agent...")
result = script_agent(mock_idea)
print(json.dumps(result, indent=2))
