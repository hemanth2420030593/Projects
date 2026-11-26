def storyboard_agent(script):
    storyboard = []

    for scene in script["script"]:
        storyboard.append({
            "scene": scene["scene"],
            "duration_sec": scene["end_sec"] - scene["start_sec"],
            "visual_prompt": "Cinematic slow-motion product shot"
        })

    return {
        "storyboard": storyboard
    }
