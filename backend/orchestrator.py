from agents.crop_agent import crop_agent
from agents.market_agent import market_agent
from agents.cultivation_agent import cultivation_agent

async def run_crop_recommendation(env_data: dict) -> dict:
    """
    Orchestrates Phase 1: Crop Recommendation based on soil/climate.
    Runs only Agent 1 and returns the top 3 crops for the user to choose from.
    """
    print("Running Crop Recommendation Agent...")
    language = env_data.get('language', 'English')
    crop_result = await crop_agent.analyze(env_data, language)
    return crop_result


async def run_report_generation(env_data: dict, selected_crop: dict) -> dict:
    """
    Orchestrates Phase 2: Post User Selection.
    Runs the market analysis and cultivation plans strictly for the chosen crop.
    """
    
    language = env_data.get('language', 'English')
    print("Running Market Analysis Agent for selected crop...")
    market_result = await market_agent.analyze(selected_crop, language)
    
    print("Running Cultivation Agent for selected crop...")
    cultivation_result = await cultivation_agent.analyze(selected_crop, env_data, language)
    
    # ---------------------------------------------------------
    # Pipeline Completion: Aggregate Agent Outputs
    # ---------------------------------------------------------
    return {
        "environmental_data": env_data,
        "selected_crop": selected_crop,
        "market_analysis": market_result,
        "cultivation_plan": cultivation_result
    }

