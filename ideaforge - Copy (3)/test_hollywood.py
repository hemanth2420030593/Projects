import asyncio
from agents.audio_agent import audio_agent

async def test_voices():
    print("--- TESTING HOLLYWOOD VOICE SELECTOR ---")
    
    # Case 1: Avengers Level Threat
    epic_script = {
        "slides": [
            {
                "slide_number": 1,
                "title": "Galactic War",
                "purpose": "Show the ultimate battle",
                "narration": "The system is under attack. We need more power."
            }
        ]
    }
    
    print("\n🔹 Scenario 1: Epic War")
    await audio_agent(epic_script)
    
    # Case 2: Peaceful Nature
    soft_script = {
        "slides": [
            {
                "slide_number": 2,
                "title": "Healing Garden",
                "purpose": "Provide care and love",
                "narration": "Rest your mind. Find peace in the soft light."
            }
        ]
    }
    
    print("\n🔹 Scenario 2: Soft Healing")
    await audio_agent(soft_script)

if __name__ == "__main__":
    asyncio.run(test_voices())
