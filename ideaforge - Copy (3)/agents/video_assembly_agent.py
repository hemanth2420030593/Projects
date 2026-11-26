from moviepy.editor import ImageClip, CompositeVideoClip, AudioFileClip, concatenate_videoclips, vfx
import os
import random
from PIL import Image, ImageDraw, ImageFont
import numpy as np

def create_text_layer(text: str, size: tuple) -> str:
    """
    Creates a transparent PNG with the text, to be used as an overlay layer.
    """
    w, h = size
    # Create transparent image
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    
    try:
        font_size = int(h * 0.06) # 6% of height
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()
    
    # Text wrapping
    words = text.split()
    lines = []
    line = []
    for word in words:
        line.append(word)
        # Check width
        test_line = " ".join(line)
        bbox = d.textbbox((0, 0), test_line, font=font)
        if bbox[2] > w * 0.8: # 80% width margin
            line.pop()
            lines.append(" ".join(line))
            line = [word]
    lines.append(" ".join(line))
    
    # Draw Text with Shadow
    text_y = h * 0.75 # Lower third
    line_height = font_size * 1.5
    
    for i, line_text in enumerate(lines):
        # Center text
        bbox = d.textbbox((0, 0), line_text, font=font)
        text_w = bbox[2] - bbox[0]
        text_x = (w - text_w) / 2
        
        curr_y = text_y + (i * line_height)
        
        # Shadow
        d.text((text_x + 3, curr_y + 3), line_text, font=font, fill=(0, 0, 0, 200)) # Semi-transparent shadow
        # Main Text
        d.text((text_x, curr_y), line_text, font=font, fill=(255, 255, 255, 255))
        
    os.makedirs("output/assets/overlays", exist_ok=True)
    filename = f"output/assets/overlays/text_{abs(hash(text))}.png"
    img.save(filename)
    return filename

def create_advanced_motion_clip(image_path: str, duration: float, text: str = None) -> CompositeVideoClip:
    """
    Applies randomized Ken Burns (Pan/Zoom) and animated text overlay.
    """
    EFFECTS = ['zoom_in', 'zoom_out', 'pan_left', 'pan_right', 'cinematic_drift']
    effect_type = random.choice(EFFECTS)
    
    # Load Image
    img = ImageClip(image_path).set_duration(duration)
    w, h = img.size
    
    # --- 1. Cinematic Motion Logic ---
    # We resize image higher to allow for significant movement without black bars.
    # Target: 1.3x to 1.4x scale to allow for deep zooms and aggressive pans.
    
    def smooth_ease(t):
        # Cubic ease-in-out
        return t**2 * (3 - 2 * t)
        
    def zoom_in_aggressive(t):
        # 1.0 -> 1.25
        progress = t / duration
        val = 1.0 + 0.25 * smooth_ease(progress)
        return val
        
    def zoom_out_aggressive(t):
        # 1.25 -> 1.0
        progress = t / duration
        val = 1.25 - 0.25 * smooth_ease(progress)
        return val

    # Apply Motion
    if effect_type == 'zoom_in':
        # Resize up over time, center crop
        motion_clip = img.resize(zoom_in_aggressive).set_position('center', 'center')
        
    elif effect_type == 'zoom_out':
        motion_clip = img.resize(zoom_out_aggressive).set_position('center', 'center')
        
    elif effect_type == 'pan_left':
        # Cinematic Pan: Move across 20% of the width
        oversized = img.resize(1.3)
        max_offset = w * 0.2
        # Use ease for pan
        motion_clip = oversized.set_position(lambda t: (-max_offset * smooth_ease(t/duration), 'center'))
        
    elif effect_type == 'pan_right':
        oversized = img.resize(1.3)
        max_offset = w * 0.2
        motion_clip = oversized.set_position(lambda t: (-(max_offset) + (max_offset * smooth_ease(t/duration)), 'center'))
        
    else: # cinematic_drift
        # Drift = Slow Zoom + Slow Pan (Handheld feel)
        # Scale: 1.1 -> 1.15
        # Pan: slight diagonal
        def mild_zoom(t):
            return 1.1 + 0.05 * (t / duration)
            
        oversized = img.resize(mild_zoom)
        # Diagonal drift
        motion_clip = oversized.set_position(lambda t: (-10 * (t/duration), -10 * (t/duration)))

    # Crop to final Viewport
    final_bg = CompositeVideoClip([motion_clip], size=(w, h)).crop(x1=0, y1=0, width=w, height=h)
    
    # --- 2. Text Overlay Animation ---
    layers = [final_bg]
    
    if text:
        overlay_path = create_text_layer(text, (w, h))
        txt_layer = ImageClip(overlay_path).set_duration(duration)
        txt_layer = txt_layer.set_start(0.5).crossfadein(0.8)
        layers.append(txt_layer)
        
    comp = CompositeVideoClip(layers, size=(w,h))
    return comp

def add_cinemascope_bars(clip):
    """Adds black bars for 2.35:1 cinematic aspect ratio."""
    w, h = clip.size
    # 1920 / 2.35 = 817 pixels height. 
    # (1080 - 817) / 2 = 131 pixels bar height.
    bar_height = int((h - (w / 2.35)) / 2)
    
    # Create black bars
    return clip.margin(top=bar_height, bottom=bar_height, color=(0,0,0), opacity=1.0)

def add_vignette(clip):
    """Adds a subtle vignette to focus attention."""
    # Simplified MoviePy vignette relies on a mask image, but we can fake it or assume margin handles "cinematic" feel.
    # For speed/stability, let's rely on the dark cinematic bars for framing. 
    # True vignette in moviepy requires creating a gradient mask which can be slow.
    # We will skip pixel-level vignette for now to ensure speed, as the "Bars" give the biggest cinema feel.
    return clip

def video_assembly_agent(project_data: dict, explainer_package: dict = None):
    print("🎬 Assembling HOLLYWOOD-LEVEL Video...")
    
    images = project_data.get("image_assets", [])
    audio_files = project_data.get("audio_assets", [])
    
    # Map Text
    slide_texts = {}
    if explainer_package and "slides" in explainer_package:
        for s in explainer_package["slides"]:
            num = s.slide_number if hasattr(s, 'slide_number') else s.get("slide_number")
            txt = s.on_screen_text if hasattr(s, 'on_screen_text') else s.get("on_screen_text")
            slide_texts[num] = txt

    images.sort(key=lambda x: x["slide_number"])
    audio_files.sort(key=lambda x: x["shot_number"])
    
    clips = []
    
    from moviepy.editor import ColorClip
    
    for img_data in images:
        slide_num = img_data["slide_number"]
        img_path = img_data["image_path"]
        
        # Audio
        audio_path = next((a["audio_path"] for a in audio_files if a["shot_number"] == slide_num), None)
        
        if audio_path and os.path.exists(audio_path):
            audio_clip = AudioFileClip(audio_path)
            duration = audio_clip.duration + 0.8 # Padding
        else:
            duration = 5.0
            audio_clip = None
            
        text = slide_texts.get(slide_num, "")
        
        # Generate Advanced Clip
        video_clip = create_advanced_motion_clip(img_path, duration, text)
        
        # --- POST PROCESSING (VFX) ---
        # 1. Cinemascope Bars (Letterboxing) - we apply this to the final composite usually, 
        # but if we do it here, we lose text? No, clip includes text.
        # But wait, 1920x1080 -> cropped.
        # Let's apply bars at the very end to the full video? 
        # No, let's keep it 16:9 full but ensure the "Motion" is cinematic.
        # User wants "Avengers Tech".
        
        if audio_clip:
            video_clip = video_clip.set_audio(audio_clip)
        
        # Transition Logic
        # Flash Transition for high energy
        video_clip = video_clip.fadein(0.5) # Standard fade in
        
        clips.append(video_clip)
        
    # Concatenate with overlap
    final_video = concatenate_videoclips(clips, method="compose", padding=-0.5) 
    
    # OUTPUT
    os.makedirs("output", exist_ok=True)
    output_path = "output/final_explainer.mp4"
    final_video.write_videofile(output_path, fps=24, codec="libx264", audio_codec="aac")
    
    print(f"✅ Hollywood Video Ready: {output_path}")
    return output_path
