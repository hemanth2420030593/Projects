from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional
import uuid
import os
import uvicorn

# Import Agents
from agents.idea_agent import idea_agent
from agents.script_agent import script_agent
from agents.visual_agent import visual_agent
from agents.video_gen_agent import video_gen_agent
from agents.audio_agent import audio_agent
from agents.video_assembly_agent import video_assembly_agent
from agents.explainer_agent import explainer_agent

app = FastAPI(title="IdeaForge Vision AI")

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Mount Static Files
os.makedirs("static", exist_ok=True)
os.makedirs("output", exist_ok=True)
app.mount("/outputs", StaticFiles(directory="output"), name="outputs")

@app.get("/")
async def read_index():
    return FileResponse('static/index.html')

# In-memory storage
projects: Dict[str, Dict[str, Any]] = {}

# Schema
class StartRequest(BaseModel):
    prompt: str

class ProjectStatus(BaseModel):
    id: str
    status: str
    current_step: str
    data: Optional[Dict[str, Any]] = None

@app.post("/api/start", response_model=ProjectStatus)
def start_project(req: StartRequest):
    # For now, redirect 'start' to explainer flow logically or just start idea gen
    # But user wants "Explainer Videos".
    # Let's make "start" just ping the idea agent for a quick summary, 
    # but the REAL work happens in /api/explain.
    
    project_id = str(uuid.uuid4())
    print(f"Starting ID: {project_id} Prompt: {req.prompt}")
    
    # Just return success, frontend should call /api/explain next or immediately
    return {
        "id": project_id,
        "status": "ready_for_explanation",
        "current_step": "idea_input",
        "data": {"prompt": req.prompt}
    }

@app.post("/api/explain")
def start_explainer(req: StartRequest):
    print(f"Starting Explainer for: {req.prompt}")
    package = explainer_agent(req.prompt)
    return {"status": "success", "data": package}

# REMOVED: Legacy approval endpoints (approve_idea, approve_script, approve_visuals)
# The Explainer Agent does this in one shot.



@app.get("/api/{project_id}/status")
def get_status(project_id: str):
    if project_id not in projects:
        raise HTTPException(status_code=404, detail="Project not found")
    return projects[project_id]

@app.post("/api/produce_explainer")
async def produce_explainer(data: dict):
    """
    Orchestrates the production of the Explainer Video (Assets -> Audio -> Assembly).
    Expects the full ExplainerPackage in the body.
    """
    print("🚀 Starting Explainer Production...")
    
    try:
        # 1. Asset Generation (Images)
        # Run blocking image gen in thread pool
        from agents.asset_gen_agent import asset_gen_agent
        from starlette.concurrency import run_in_threadpool
        from fastapi import HTTPException
        
        print("  1. Generating Visual Assets...")
        # Since asset_gen_agent is blocking (calls sync google SDK), run in threadpool
        visual_assets = await run_in_threadpool(asset_gen_agent, data)
        
        # 2. Audio Generation
        print("  2. Generating Audio...")
        # Dictionary wrapper for compatibility
        audio_assets = await audio_agent(data)
        
        # 3. Assembly
        print("  3. Assembling Video...")
        project_data = {
            "image_assets": visual_assets["image_assets"],
            "audio_assets": audio_assets["audio_assets"]
        }
        
        # Run blocking assembly in thread pool
        from agents.video_assembly_agent import video_assembly_agent
        final_video = await run_in_threadpool(video_assembly_agent, project_data, data)
        
        return {"status": "success", "video_path": final_video}
        
    except Exception as e:
        print(f"❌ Production Error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
