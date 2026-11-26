def video_agent(media):
    total_duration = 0

    for asset in media["assets"]:
        total_duration += asset["duration_sec"]

    return {
        "final_video_url": "https://fake-assets.com/final_video.mp4",
        "total_duration_sec": total_duration,
        "resolution": "1920x1080"
    }
