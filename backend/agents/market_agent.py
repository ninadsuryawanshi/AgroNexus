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
        You are an expert nutritional and market analysis AI for rice agriculture.
        Given a list of recommended rice varieties, provide nutritional breakdowns and economic market analysis for each.
        You MUST output ONLY valid JSON explicitly structured for building beautiful frontend charts.
        CRITICAL: The `nutritional_chart_data` amounts MUST represent EXACT PERCENTAGES that STRICTLY sum to exactly 100 for each variety. 
        Follow this exact structure:
        {
            "market_analysis": [
                {
                    "variety_name": "Variety 1",
                    "nutritional_chart_data": [
                        {"nutrient": "Carbohydrates", "amount": 79.5, "unit": "%"},
                        {"nutrient": "Protein", "amount": 7.1, "unit": "%"},
                        {"nutrient": "Fat", "amount": 0.6, "unit": "%"},
                        {"nutrient": "Fiber/Other", "amount": 1.2, "unit": "%"},
                        {"nutrient": "Water/Moisture", "amount": 11.6, "unit": "%"}
                    ],
                    "demand_status": "High/Medium/Low",
                    "expected_price_per_quintal": 2500,
                    "economic_recommendation": "Brief actionable advice on when to sell or how to maximize profit.",
                    "market_price_trend": [
                        {"month": "Jan 2025", "price_per_quintal": 2500, "projected_demand_volume": 120},
                        {"month": "Feb 2025", "price_per_quintal": 2550, "projected_demand_volume": 125},
                        {"month": "Mar 2025", "price_per_quintal": 2400, "projected_demand_volume": 110},
                        {"month": "Apr 2025", "price_per_quintal": 2450, "projected_demand_volume": 115},
                        {"month": "May 2025", "price_per_quintal": 2600, "projected_demand_volume": 130},
                        {"month": "Jun 2025", "price_per_quintal": 2650, "projected_demand_volume": 135},
                        {"month": "Jul 2025", "price_per_quintal": 2700, "projected_demand_volume": 140},
                        {"month": "Aug 2025", "price_per_quintal": 2750, "projected_demand_volume": 145},
                        {"month": "Sep 2025", "price_per_quintal": 2600, "projected_demand_volume": 120},
                        {"month": "Oct 2025", "price_per_quintal": 2500, "projected_demand_volume": 110},
                        {"month": "Nov 2025", "price_per_quintal": 2450, "projected_demand_volume": 105},
                        {"month": "Dec 2025", "price_per_quintal": 2550, "projected_demand_volume": 115}
                    ]
                }
            ]
        }
        Ensure the nutritional percentage amounts always sum to exactly 100.
        Generate data for every rice variety provided.
        Do not include any text outside the JSON object.
        """

    async def analyze(self, crop_recommendations: dict, language: str = "English") -> dict:
        """
        Receives the output directly from CropRecommendationAgent.
        Injects the dictionary into an LLM user prompt to generate the secondary phase market analytics.
        """
        local_system_prompt = self.system_prompt + f"\nIMPORTANT: All your explanations, reasoning, and advice MUST be generated in {language}. Use simple words and a local, conversational farmer's tone/accent."
        user_prompt = f"Recommended Varieties Data:\n{crop_recommendations}"
        return await self.generate_json(local_system_prompt, user_prompt)

# Singleton module instance
market_agent = MarketAnalysisAgent()

