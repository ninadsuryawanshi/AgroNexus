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
        You are an elite agricultural AI specializing in rice farming. 
        Your task is to analyze environmental data and recommend the most suitable rice varieties.
        You must output ONLY valid JSON in the following format:
        {
            "recommendations": [
                {
                    "variety_name": "Name of rice",
                    "confidence_score": 95,
                    "rank": 1,
                    "reasoning": "Detailed agronomic reasoning for why this variety is suitable."
                }
            ]
        }
        Provide exactly 3 recommendations, ranked by confidence_score in descending order (Rank 1 is the highest score).
        Do not include any text outside the JSON object.
        """

    async def analyze(self, env_data: dict) -> dict:
        """
        Public execution method called by the Orchestrator.
        Takes the raw frontend environmental data, formats it into a user prompt, 
        and dispatches the LLM call asynchronously.
        """
        user_prompt = f"Environmental Data:\n{env_data}"
        return await self.generate_json(self.system_prompt, user_prompt)

# Instantiate a singleton-like instance used across the application state
crop_agent = CropRecommendationAgent()

