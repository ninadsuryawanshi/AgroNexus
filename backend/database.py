import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Load environment variables from the .env file in the backend directory
load_dotenv()

# Get the MongoDB connection string, with a fallback default for local development
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
# Define the default database name for the AgroNexus project
DATABASE_NAME = "agronexus"

class Database:
    """A Singleton-like wrapper holding the Async Motor client connection."""
    client: AsyncIOMotorClient = None

# Initialize the global Database instance
db = Database()

import certifi
async def connect_to_mongo():
    db.client = AsyncIOMotorClient(MONGODB_URI, tlsCAFile=certifi.where(), serverSelectionTimeoutMS=5000)
    # Actually test the connection at startup
    await db.client.admin.command('ping')
    print("Connected to MongoDB")

async def close_mongo_connection():
    """Event handler for FastAPI shutdown: Closes the MongoDB connection gracefully."""
    if db.client:
        db.client.close()
        print("Closed MongoDB connection")

def get_database():
    """Helper method to quickly retrieve the connected motor database object."""
    return db.client[DATABASE_NAME]

