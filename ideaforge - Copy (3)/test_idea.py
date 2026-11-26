import json
from agents.idea_agent import idea_agent

test_prompt = "Apple 16 slowmo cinematic cuts"
print(f"Testing with prompt: {test_prompt}")

result = idea_agent(test_prompt)
print(json.dumps(result, indent=2))
