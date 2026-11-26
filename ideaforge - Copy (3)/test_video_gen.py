import json
from agents.video_gen_agent import video_gen_agent

# Mock visual plan from Visual Agent
mock_visual_plan = {
    "prompts": [
        {
            "shot_number": 1,
            "optimized_prompt": "Cinematic close-up of a futuristic smartphone lens in a dark studio, with rim lighting, 8k resolution, photorealistic.",
            "negative_prompt": "cartoon, blurry, low res"
        },
        {
            "shot_number": 2,
            "optimized_prompt": "Cyberpunk city street at night with neon rain, wet pavenment, highly detailed.",
            "negative_prompt": "cartoon, blurry, low res"
        }
    ]
}

print("Testing Video Gen Agent (Keyframes)...")
result = video_gen_agent(mock_visual_plan)
print(json.dumps(result, indent=2))
