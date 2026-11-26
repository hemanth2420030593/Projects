def media_agent(storyboard):
    assets = []

    for scene in storyboard["storyboard"]:
        assets.append({
            "scene": scene["scene"],
            "image_url": f"https://fake-assets.com/scene_{scene['scene']}.png",
            "voiceover_audio_url": f"https://fake-assets.com/scene_{scene['scene']}.mp3",
            "duration_sec": scene["duration_sec"]
        })

    return {
        "assets": assets
    }
