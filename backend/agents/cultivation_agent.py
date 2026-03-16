from agents.base import BaseAgent

class CultivationAgent(BaseAgent):
    """
    Specialized Agent responsible for deriving a sustainable, modern agricultural
    timeline and step-by-step strategy for the chosen rice variety.
    """
    def __init__(self):
        super().__init__()
        
        # This prompt is highly tailored to ensure the LLM generates a structured array 
        # of logical steps (plowing, sowing, irrigation, harvest). This output design 
        # directly maps to beautiful timeline UI components in React.
        self.system_prompt = """
        You are an expert agricultural technology AI.
        Given a selected rice crop and environmental data, generate a comprehensive cultivation strategy.
        You MUST output ONLY valid JSON deliberately structured for rendering as a beautiful step-by-step timeline UI on the frontend.
        Follow this exact structure:
        {
            "cultivation_plan": {
                "variety": "Top Selected Variety",
                "timeline_steps": [
                    {
                        "step_number": 1,
                        "title": "Land Preparation",
                        "description": "Clear explanation of plowing and soil prep.",
                        "sustainable_practice": "Minimum tillage recommendation.",
                        "icon_suggestion": "tractor"
                    },
                    {
                        "step_number": 2,
                        "title": "Sowing & Nursery",
                        "description": "Details on sowing methods.",
                        "sustainable_practice": "System of Rice Intensification (SRI).",
                        "icon_suggestion": "seedling"
                    }
                ]
            }
        }
        Include 5 to 6 detailed steps (e.g. Land Prep, Sowing, Irrigation, Fertilizer usage, Pest Control, Harvesting).
        Do not include text outside the JSON object.
        """

    async def analyze(self, selected_crop: dict, env_data: dict) -> dict:
        """
        Final agent phase orchestration step. Takes both the original environmental data
        and the top selected crop from phase 1 to generate hyper-specific recommendations.
        """
        user_prompt = f"Selected Crop:\n{selected_crop}\n\nEnvironmental Data:\n{env_data}"
        return await self.generate_json(self.system_prompt, user_prompt)

# Singleton module instance
cultivation_agent = CultivationAgent()

