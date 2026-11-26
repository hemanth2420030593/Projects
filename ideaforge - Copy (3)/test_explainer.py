import json
from agents.explainer_agent import explainer_agent

idea = "IdeaForge Vision AI helps founders turn raw startup ideas into AI-generated explainer videos in minutes."

print("Testing Explainer Agent...")
try:
    result = explainer_agent(idea)
    print(json.dumps(result, indent=2))
except Exception as e:
    print(f"Error: {e}")
