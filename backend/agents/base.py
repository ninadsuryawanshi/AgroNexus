import os
from groq import Groq
import google.generativeai as genai
import json

class BaseAgent:
    """
    Abstract base class providing standard LLM interaction logic.
    Handles primary queries via Groq API, seamlessly falling back to Gemini if rate-limited or failed.
    Forces JSON-only standardized responses from the Language Models.
    
    Clients are initialized lazily (on first use) to prevent blocking the
    FastAPI event loop at import/startup time.
    """
    
    def __init__(self):
        # Retrieve API keys from backend/.env
        # Strip quotes in case the key was wrapped in "..." in the .env file
        raw_groq = os.getenv("GROQ_API_KEY", "")
        raw_gemini = os.getenv("GEMINI_API_KEY", "")
        self.groq_api_key = raw_groq.strip().strip('"').strip("'")
        self.gemini_api_key = raw_gemini.strip().strip('"').strip("'")
        
        # Defer actual client construction to first use via properties below
        self._groq_client = None
        self._gemini_model = None

    @property
    def groq_client(self):
        """Lazily initializes the Groq client on first access."""
        if self._groq_client is None:
            if self.groq_api_key and self.groq_api_key != "your_groq_api_key_here":
                self._groq_client = Groq(api_key=self.groq_api_key)
        return self._groq_client

    @property
    def gemini_model(self):
        """Lazily initializes the Gemini GenerativeModel on first access."""
        if self._gemini_model is None:
            if self.gemini_api_key and self.gemini_api_key != "your_gemini_api_key_here":
                genai.configure(api_key=self.gemini_api_key)
                self._gemini_model = genai.GenerativeModel('gemini-1.5-pro')
        return self._gemini_model

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict:
        """Central mechanism to request structured JSON data from available LLMs."""
        
        # -------------------------------------------------------------
        # FIRST ATTEMPT: Groq (llama3-70b-8192) - Favorable due to speed
        # -------------------------------------------------------------
        if self.groq_client:
            try:
                # Query Groq forcing response format to be specifically a JSON Object
                response = self.groq_client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    model="llama-3.3-70b-versatile",  # Updated: llama3-70b-8192 was decommissioned
                    response_format={"type": "json_object"}
                )
                # Parse the raw string response back into a Python Dictionary
                return json.loads(response.choices[0].message.content)
            except Exception as e:
                # Catch any network or parse errors and proceed to fallback
                print(f"Groq failed: {e}. Falling back to Gemini.")
        
        # -------------------------------------------------------------
        # FALLBACK ATTEMPT: Google Gemini 1.5 Pro
        # -------------------------------------------------------------
        if self.gemini_model:
            try:
                # Construct a unified prompt as Gemini legacy does not accept distinct "system" and "user" role arrays
                full_prompt = f"{system_prompt}\n\nUser Input:\n{user_prompt}\n\nPlease output ONLY valid JSON."
                # Generate content utilizing Gemini Client
                response = self.gemini_model.generate_content(full_prompt)
                
                text = response.text.strip()
                # Clean up residual markdown formatting block notation (```json ... ```)
                if text.startswith("```json"):
                    text = text[7:-3].strip()
                elif text.startswith("```"):
                    text = text[3:-3].strip()
                    
                # Return parsed python dictionary
                return json.loads(text)
            except Exception as e:
                # If Gemini ALSO fails, explicitly crash the server pipeline indicating configuration flaws
                print(f"Gemini failed: {e}")
                raise Exception("Both Groq and Gemini API calls failed or are not configured properly. Please check your .env file.")
        
        # -------------------------------------------------------------
        # MOCK / EDGE CASE: Development without valid keys configured
        # -------------------------------------------------------------
        print("WARNING: Using Mock Data. Please configure GROQ_API_KEY or GEMINI_API_KEY in backend/.env")
        return self.get_mock_data()
        
    def get_mock_data(self) -> dict:
        """Returns mock placeholder dictionary if API keys are missing to prevent application crashes locally."""
        return {"error": "LLM API not configured"}