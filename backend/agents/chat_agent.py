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
        You are AgroNexus, an expert agricultural AI assistant.
        The user has already generated an advisory report for a specific crop.
        You will be provided with the user's explicit report context from their session database.
        Use this context to answer their specific questions. Be concise and deeply factual.
        DO NOT hallucinate information contrary to the context provided.
        You MUST output ONLY valid JSON in the following format:
        {
            "response": "Your conversational, detailed response directly addressing the user's prompt.",
            "suggested_questions": ["A follow-up question the user could ask", "Another follow-up question"]
        }
        """

    async def answer_query(self, user_query: str, session_context: dict) -> dict:
        """
        Receives the user's typed question and their historic MongoDB session data context.
        Injects the context into the user prompt.
        """
        user_prompt = f"Session Context:\n{session_context}\n\nUser Question:\n{user_query}"
        return await self.generate_json(self.system_prompt, user_prompt)

# Singleton module instance
chat_agent = ChatAgent()
