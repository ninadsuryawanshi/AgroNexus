import os
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from database import connect_to_mongo, close_mongo_connection, get_database
from orchestrator import run_crop_recommendation, run_report_generation
from auth import get_password_hash, verify_password, create_access_token, get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
from agents.chat_agent import chat_agent
from datetime import timedelta
from dotenv import load_dotenv
from bson.objectid import ObjectId

# Initialize the environment variable logic
load_dotenv()

# Instantiate the main FastAPI web application
app = FastAPI(title="AgroNexus API")

origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
]

# Setup Cross-Origin Resource Sharing (CORS) to accept requests from our React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins temporarily for development ease
    allow_credentials=True,
    allow_methods=["*"], # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],
)

# Bind the database connection logic to application startup/shutdown events
app.add_event_handler("startup", connect_to_mongo)
app.add_event_handler("shutdown", close_mongo_connection)

# --- Pydantic Models ---
class UserCreate(BaseModel):
    username: str
    password: str 

class EnvironmentalData(BaseModel):
    """Pydantic datamodel enforcing type safety and validation on incoming frontend data."""
    ph: float
    nitrogen: float
    phosphorus: float
    potassium: float
    moisture: float
    temperature: float
    humidity: float
    location: str
    language: str = "English"

class GenerateReportRequest(BaseModel):
    env_data: EnvironmentalData
    selected_crop: dict

class ChatRequest(BaseModel):
    report_id: str
    query: str
    language: str = "English"

# --- Authentication Endpoints ---
@app.post("/api/users/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate):
    db = get_database()
    existing_user = await db.users.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    user_dict = {"username": user.username, "hashed_password": hashed_password}
    await db.users.insert_one(user_dict)
    return {"message": "User registered successfully"}

@app.post("/api/users/login")
async def login_user(form_data: OAuth2PasswordRequestForm = Depends()):
    db = get_database()
    user = await db.users.find_one({"username": form_data.username})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# --- AgroNexus Endpoints ---

# Phase 1: Recommend top 3 crops based on environmental data
@app.post("/api/recommend_crops")
async def get_crop_recommendations(data: EnvironmentalData, current_user: str = Depends(get_current_user)):
    try:
        # Pass the validated JSON dictionary payload to orchestrate Agent 1
        crop_result = await run_crop_recommendation(data.model_dump())
        return {"status": "success", "data": crop_result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Phase 2: Generate the final nutritional and cultivation report for the specifically chosen crop
@app.post("/api/generate_report")
async def generate_final_report(req: GenerateReportRequest, current_user: str = Depends(get_current_user)):
    try:
        # Run Agents 2 and 3 sequentially based on the selected crop
        report = await run_report_generation(req.env_data.model_dump(), req.selected_crop)
        
        # Add metadata and username for tracking
        report["username"] = current_user
        
        db = get_database()
        
        # Insert the complete generated advisory report synchronously into the database collection
        result = await db.reports.insert_one(report)
        
        # Convert the automatically generated ObjectId to a string so it can be JSON serialized accurately
        report["_id"] = str(result.inserted_id)
            
        return {"status": "success", "data": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Contextual RAG Chat Route
@app.post("/api/chat")
async def chat_with_agent(req: ChatRequest, current_user: str = Depends(get_current_user)):
    try:
        db = get_database()
        # Ensure the user only accesses their own reports natively
        report = await db.reports.find_one({"_id": ObjectId(req.report_id), "username": current_user})
        
        if not report:
            raise HTTPException(status_code=404, detail="Advisory Report context not found.")
            
        # Convert ObjectId strictly to strings prior to passing to LLM to prevent BSON decoding blowups
        report["_id"] = str(report["_id"])
        
        chat_response = await chat_agent.answer_query(req.query, report, req.language)
        return {"status": "success", "data": chat_response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


