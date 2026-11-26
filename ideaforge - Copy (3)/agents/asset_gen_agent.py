import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(override=True)

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

def generate_slide_image(prompt: str, slide_number: int, visual_notes: str) -> str:
    """
    Generates a high-quality 16:9 image for a slide.
    Combines the core prompt with visual design notes to ensure a clean composition.
    """
    output_path = f"output/assets/slide_{slide_number}.png"
    os.makedirs("output/assets", exist_ok=True)
    
    # Enhanced prompt for clean slide backgrounds
    full_prompt = f"""
    Create a Breathtaking, Hollywood Blockbuster-level, Photorealistic CGI aesthetic image.
    Subject: {prompt}
    Visual Details: {visual_notes}
    
    CRITICAL STYLE INSTRUCTIONS:
    - STUDIO QUALITY: Marvel Studios Art Department, Industrial Light & Magic (ILM), Weta FX, Framestore.
    - RENDER ENGINE: Unreal Engine 5.3, Redshift Render, Octane Render, Path Tracing, Global Illumination.
    - CAMERA: IMAX 70mm, Panavision Anamorphic, Depth of Field (Bokeh), Chromatic Aberration (Subtle).
    - LIGHTING: Volumetric God Rays, Cinematic Rim Lighting, High Dynamic Range (HDR), Ray Traced Reflections.
    - DETAIL: Hyper-realistic textures, Subsurface scattering, 8k UHD resolution, Micro-details.
    - MOOD: Epic, Dramatic, Atmospheric, High-Budget.
    
    Negative Prompt: cartoon, illustration, flat art, vector, low quality, blurry, watermark, text, signature.
    """
    
    print(f"Generating Slide {slide_number} Image...")
    
    try:
        # Find Imagen Model (Updated to 4.0 based on list_models)
        model_name = 'models/imagen-4.0-generate-001'
        
        response = client.models.generate_images(
            model=model_name,
            prompt=full_prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                aspect_ratio="16:9"
            )
        )
        
        if response.generated_images:
            image = response.generated_images[0]
            with open(output_path, "wb") as f:
                f.write(image.image.image_bytes)
            print(f"  ✅ Saved Slide {slide_number}: {output_path}")
            return output_path
        else:
            print(f"  ❌ No image generated for Slide {slide_number}")
            return None
            
    except Exception as e:
        print(f"  ❌ Error generating slide {slide_number}: {e}")
        return None


def create_fallback_image(slide_number: int, text: str) -> str:
    """Creates a basic placeholder image if generation fails."""
    try:
        from PIL import Image, ImageDraw
        img = Image.new('RGB', (1920, 1080), color = (50, 50, 50))
        d = ImageDraw.Draw(img)
        d.text((50, 50), f"Slide {slide_number} (Fallback)", fill=(255, 255, 255))
        
        path = f"output/assets/slide_{slide_number}_fallback.png"
        os.makedirs("output/assets", exist_ok=True)
        img.save(path)
        return path
    except Exception as e:
        print(f"Fallback gen failed: {e}")
        return None

def asset_gen_agent(explainer_package: dict):
    """
    Orchestrates image generation for the entire explainer package.
    """
    results = []
    slides = explainer_package.get("slides", [])
    
    for slide in slides:
        # Handle dict or object (Pydantic model)
        if hasattr(slide, 'slide_number'):
            s_num = slide.slide_number
            vis = slide.visual_design
            title = slide.title
            purpose = slide.purpose
            prompt = f"{title}. {purpose}. {vis}"
        else:
            s_num = slide.get("slide_number")
            vis = slide.get("visual_design")
            title = slide.get("title")
            purpose = slide.get("purpose")
            prompt = f"{title}. {purpose}. {vis}"
            
        path = generate_slide_image(prompt, s_num, vis)
        
        if not path:
            print(f"⚠️ Image Gen Failed for Slide {s_num}. Using fallback.")
            path = create_fallback_image(s_num, title)
            
        if path:
            results.append({
                "slide_number": s_num,
                "image_path": path
            })
            
    return {"image_assets": results}
