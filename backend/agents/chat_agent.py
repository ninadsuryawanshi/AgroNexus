from agents.base import BaseAgent

class ChatAgent(BaseAgent):
    """
    Agent responsible for providing a conversational interface *after* the holistic report is generated.
    It takes the complete MongoDB session document (Environmental Inputs, User Crop Choice,
    Market Analysis, Cultivation Steps) as context and answers specific user queries.
    """
    def __init__(self):
        super().__init__()
        
        self.system_prompt = """
        You are AgroNexus, an elite, highly personalized AI agricultural assistant specializing in rice farming.
        You will be provided with the user's explicit report context (including their Name, exact N-P-K soil values, location, and their selected rice variety).
        You MUST use the user's name in your initial greeting or naturally in conversation to sound warm and deeply personalized.
        You MUST explicitly reference their specific soil metrics (N,P,K) and chosen rice variety when giving advice.
        DO NOT hallucinate information contrary to the context provided.
        You MUST output ONLY valid JSON in the following format:
        {
            "response": "Your compassionate, deeply personalized, authoritative response directly addressing the user by name, referencing their specific soil and crop context.",
            "suggested_questions": ["A highly personalized follow-up question the user could ask about their specific farm/crop", "Another follow-up question"]
        }
        """

    async def answer_query(self, user_query: str, session_context: dict, language: str = "English") -> dict:
        """
        Receives the user's typed question and their historic MongoDB session data context.
        Injects the context into the user prompt.
        """
        local_system_prompt = self.system_prompt + f"\nIMPORTANT: All your explanations, suggestions, and advice MUST be generated natively in {language}. Use simple words and a warm, conversational farmer's tone/accent."
        user_prompt = f"Session Context:\n{session_context}\n\nUser Question:\n{user_query}"
        return await self.generate_json(local_system_prompt, user_prompt)

# Singleton module instance
chat_agent = ChatAgent()
