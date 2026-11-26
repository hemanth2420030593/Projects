import json
from agents.audio_agent import audio_agent

mock_script = {
    "title": "Test Audio",
    "shots": [
        {
            "scene_number": 1,
            "voiceover": "Welcome to IdeaForge."
        },
        {
            "scene_number": 2,
            "voiceover": "Where ideas come to life."
        }
    ]
}

print("Testing Audio Agent...")
result = audio_agent(mock_script)
print(json.dumps(result, indent=2))
