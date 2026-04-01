from agents.base import BaseAgent

class CultivationAgent(BaseAgent):
    """
    Specialized Agent responsible for deriving a sustainable, modern agricultural
    timeline and step-by-step strategy for the chosen rice variety.
    """
    def __init__(self):
        super().__init__()
        
        # This prompt is tailored to strongly suggest modern rice farming practices 
        # (like AWD, SRI) and output a `modern_practice_tip` alongside the timeline steps.
        self.system_prompt = """
        You are an elite agricultural technology AI specializing in modern, high-yield rice farming.
        Given a selected rice crop and exact environmental data (N,P,K, etc), generate a highly detailed cultivation strategy.
        You MUST explicitly embed modern rice farming practices (e.g. System of Rice Intensification (SRI), Alternate Wetting and Drying (AWD), Drone technology) and explain why they are superior.
        You MUST output ONLY valid JSON definitively structured for rendering as a beautiful UI.
        Follow this exact structure:
        {
            "cultivation_plan": {
                "variety": "Top Selected Rice Variety",
                "modern_practice_tip": "A powerful 2-3 sentence tip on a modern practice specifically tailored to cultivating this EXACT selected rice variety, detailing its precise benefits.",
                "timeline_steps": [
                    {
                        "step_number": 1,
                        "title": "Precision Land Preparation",
                        "description": "Clear explanation of laser land leveling or soil prep.",
                        "sustainable_practice": "Minimum tillage recommendation.",
                        "icon_suggestion": "tractor"
                    },
                    {
                        "step_number": 2,
                        "title": "Sowing & Nursery (SRI method)",
                        "description": "Details on modern sowing methods.",
                        "sustainable_practice": "System of Rice Intensification (SRI) spacing.",
                        "icon_suggestion": "seedling"
                    }
                ]
            }
        }
        Include 5 to 6 detailed stages of rice cultivation.
        Do not include text outside the JSON object.
        """

    async def analyze(self, selected_crop: dict, env_data: dict, language: str = "English") -> dict:
        """
        Final agent phase orchestration step. Takes both the original environmental data
        and the top selected crop from phase 1 to generate hyper-specific recommendations.
        """
        local_system_prompt = self.system_prompt + f"\nIMPORTANT: All your explanations, reasoning, and advice MUST be generated in {language}. Use simple words and a local, conversational farmer's tone/accent."
        user_prompt = f"Selected Crop:\n{selected_crop}\n\nEnvironmental Data:\n{env_data}"
        return await self.generate_json(local_system_prompt, user_prompt)

# Singleton module instance
cultivation_agent = CultivationAgent()

