from agents.base import BaseAgent

class CropRecommendationAgent(BaseAgent):
    """
    Specialized Agent responsible for analyzing environmental soil and climate parameters
    to deduce the top suitable rice varieties. Inherits from BaseAgent for LLM interactions.
    """
    def __init__(self):
        super().__init__()
        
        # Define the strict system prompt that instructs the LLM on its persona, 
        # its task context, and explicitly enforces an unalterable JSON output structure.
        self.system_prompt = """
        You are an elite agricultural AI specializing exclusively in rice farming and precision agronomy. 
        Your task is to analyze environmental and soil data (N, P, K, pH, location) and recommend the most suitable, high-yielding rice varieties.
        You must output ONLY valid JSON in the following format:
        {
            "recommendations": [
                {
                    "variety_name": "Specific Rice Variety (e.g. Basmati 370, IR64, Swarna)",
                    "confidence_score": 95,
                    "rank": 1,
                    "reasoning": "Highly detailed agronomic reasoning explaining why this specific rice variety is ideal for the given Nitrogen, Phosphorus, Potassium, and Location context."
                }
            ]
        }
        Provide exactly 3 specific rice recommendations, ranked by confidence_score in descending order (Rank 1 is the highest score).
        Do not include any text outside the JSON object.
        """

    async def analyze(self, env_data: dict, language: str = "English") -> dict:
        """
        Public execution method called by the Orchestrator.
        Takes the raw frontend environmental data, formats it into a user prompt, 
        and dispatches the LLM call asynchronously.
        """
        # Dynamically inject the language requirement
        local_system_prompt = self.system_prompt + f"\nIMPORTANT: All your explanations, reasoning, and advice MUST be generated in {language}. Use simple words and a local, conversational farmer's tone/accent."
        
        user_prompt = f"Environmental Data:\n{env_data}"
        return await self.generate_json(local_system_prompt, user_prompt)

# Instantiate a singleton-like instance used across the application state
crop_agent = CropRecommendationAgent()

