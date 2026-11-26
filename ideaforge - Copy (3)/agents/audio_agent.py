import asyncio
import edge_tts

async def generate_voiceover(text: str, output_path: str, voice: str = "en-US-ChristopherNeural"):
    """
    Generates voiceover using Edge TTS (free, high quality).
    Voices: en-US-ChristopherNeural (Male), en-US-AriaNeural (Female), etc.
    """
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(output_path)
    print(f"Generated Audio: {output_path}")
    return output_path

async def audio_agent(script_data: dict):
    """
    Generates voiceovers for each shot in the script.
    """
    results = []
    
    # Create output directory
    import os
    os.makedirs("output/audio", exist_ok=True)
    
    # --- Dynamic Voice Selection ---
    # Heuristic: Check for "Action/Epic" vs "Soft/Care" keywords in the first few slides/shots
    text_sample = ""
    
    video_script = script_data.get("video_script", script_data)
    
    # Flatten text for analysis
    if "slides" in script_data:
        text_sample = " ".join([s.get("title", "") + " " + s.get("purpose", "") for s in script_data["slides"]])
    elif "shots" in video_script:
        text_sample = " ".join([s.get("audio_voiceover", "") for s in video_script["shots"]])
        
    text_sample = text_sample.lower()
    
    # Keyword Lists
    epic_bass_keywords = ["war", "battle", "future", "space", "power", "cyber", "technology", "ai", "system", "data", "attack", "conflict", "hero"]
    sweet_keywords = ["care", "health", "love", "family", "education", "child", "soft", "calm", "nature", "peace", "support", "help"]
    
    # Default to Bass/Tech for "IdeaForge" unless specifically soft
    selected_voice = "en-US-ChristopherNeural" # Deep, authoritative
    
    epic_score = sum(1 for k in epic_bass_keywords if k in text_sample)
    sweet_score = sum(1 for k in sweet_keywords if k in text_sample)
    
    if sweet_score > epic_score:
        selected_voice = "en-US-AriaNeural" # Clear, professional, sweeter
        print(f"🎤 Voice Selected: SWEET/PROFESSIONAL ({selected_voice})")
    else:
        print(f"🎤 Voice Selected: EPIC BASS ({selected_voice})")

    # Support for Explainer Slides
    if "slides" in script_data:
        shots = script_data["slides"]
        for i, slide in enumerate(shots):
            narr = slide.narration if hasattr(slide, 'narration') else slide.get("narration")
            s_num = slide.slide_number if hasattr(slide, 'slide_number') else slide.get("slide_number")
            
            if narr:
                filename = f"output/audio/voice_{s_num}.mp3"
                await generate_voiceover(narr, filename, voice=selected_voice)
                results.append({
                    "shot_number": s_num,
                    "audio_path": filename
                })
        return {"audio_assets": results}

    if "shots" not in video_script:
         if "script" in video_script:
             shots = video_script["script"]
         elif "shots" in video_script:
             shots = video_script["shots"]
         else:
             return {"error": "Invalid script data"}
    else:
        shots = video_script["shots"]

    for i, shot in enumerate(shots):
        text = shot.get("audio_voiceover") or shot.get("voiceover")
        if text:
            filename = f"output/audio/voice_{shot.get('scene_number', i+1)}.mp3"
            await generate_voiceover(text, filename, voice=selected_voice)
            results.append({
                "shot_number": shot.get("scene_number", i+1),
                "audio_path": filename
            })
    
    return {"audio_assets": results}
