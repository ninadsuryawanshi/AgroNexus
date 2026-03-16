from agents.base import BaseAgent

class MarketAnalysisAgent(BaseAgent):
    """
    Specialized Agent responsible for deriving nutritional facts and real-world market economics 
    for newly recommended rice varieties.
    """
    def __init__(self):
        super().__init__()
        
        # Prompt enforces the generation of specific key-value shapes designed to be directly 
        # ingestible by React-based Frontend charting libraries (e.g. Recharts, Chart.js)
        self.system_prompt = """
        You are an expert nutritional and market analysis AI for agriculture.
        Given a list of recommended rice varieties, provide nutritional breakdowns and economic market analysis.
        You MUST output ONLY valid JSON explicitly structured for building beautiful frontend charts (e.g., Recharts format).
        Follow this exact structure:
        {
            "market_analysis": [
                {
                    "variety_name": "Variety 1",
                    "nutritional_chart_data": [
                        {"nutrient": "Carbs", "amount": 80, "unit": "g"},
                        {"nutrient": "Protein", "amount": 7, "unit": "g"},
                        {"nutrient": "Vitamins", "amount": 2, "unit": "mg"},
                        {"nutrient": "Minerals", "amount": 3, "unit": "mg"}
                    ],
                    "demand_status": "High/Medium/Low",
                    "expected_price_per_quintal": 2500,
                    "economic_recommendation": "Brief actionable advice on when to sell or how to maximize profit.",
                    "market_price_trend": [
                        {"month": "Jan", "price_per_quintal": 2500},
                        {"month": "Feb", "price_per_quintal": 2550},
                        {"month": "Mar", "price_per_quintal": 2400}
                    ]
                }
            ]
        }
        Generate data for every variety provided. Keep nutritional amounts realistic.
        Do not include any text outside the JSON object.
        """

    async def analyze(self, crop_recommendations: dict) -> dict:
        """
        Receives the output directly from CropRecommendationAgent.
        Injects the dictionary into an LLM user prompt to generate the secondary phase market analytics.
        """
        user_prompt = f"Recommended Varieties Data:\n{crop_recommendations}"
        return await self.generate_json(self.system_prompt, user_prompt)

# Singleton module instance
market_agent = MarketAnalysisAgent()

