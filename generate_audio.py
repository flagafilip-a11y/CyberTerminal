import json
import os
import asyncio
import edge_tts

STORY_PATH = "src/data/story.json"
AUDIO_DIR = "public/audio"

VOICES = {
    "Flager": "pl-PL-MarekNeural",
    "Fagatka": "pl-PL-ZofiaNeural",
    "System": "pl-PL-ZofiaNeural"
}

async def generate_speech(text, voice, filepath):
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(filepath)

async def main():
    if not os.path.exists(AUDIO_DIR):
        os.makedirs(AUDIO_DIR)
        
    with open(STORY_PATH, 'r', encoding='utf-8') as f:
        data = json.load(f)
        
    for node in data.get("nodes", []):
        node_id = node.get("id", "unknown")
        sender = node.get("sender", "System")
        text = node.get("text", "")
        
        # Determine voice based on sender
        voice = VOICES.get(sender, VOICES["System"])
        
        # Clean text for edge-tts (remove inline markdown like `scan`)
        clean_text = text.replace("`", "")
        
        if clean_text:
            audio_filename = f"{node_id}_main.mp3"
            audio_path = os.path.join(AUDIO_DIR, audio_filename)
            print(f"Generating audio for node: {node_id} [{sender}] -> {audio_filename}")
            await generate_speech(clean_text, voice, audio_path)
            node["audio"] = f"/audio/{audio_filename}"
            
        # Choices are spoken by Fagatka (The user)
        if "choices" in node:
            for idx, choice in enumerate(node["choices"]):
                choice_text = choice.get("text", "")
                if choice_text:
                    clean_choice = choice_text.replace("`", "")
                    choice_audio_filename = f"{node_id}_choice_{idx}.mp3"
                    choice_audio_path = os.path.join(AUDIO_DIR, choice_audio_filename)
                    print(f"Generating audio for choice: {node_id} [Fagatka] -> {choice_audio_filename}")
                    await generate_speech(clean_choice, VOICES["Fagatka"], choice_audio_path)
                    choice["audio"] = f"/audio/{choice_audio_filename}"
                    
    with open(STORY_PATH, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        
    print("Done! All audio generated and story.json updated.")

if __name__ == "__main__":
    asyncio.run(main())
