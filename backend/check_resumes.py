"""
Script to check if resumes are stored in MongoDB
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

async def check_resumes():
    # Connect to MongoDB
    mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    client = AsyncIOMotorClient(mongodb_url)
    db = client.ats_db
    
    print("Checking candidates collection...")
    candidates = await db.candidates.find({"org_id": "default"}).to_list(length=100)
    
    print(f"\nFound {len(candidates)} candidates\n")
    
    for candidate in candidates:
        print(f"Name: {candidate.get('name')}")
        print(f"Email: {candidate.get('email')}")
        print(f"Resume URL: {candidate.get('resume_url')}")
        print(f"Has resume: {'Yes' if candidate.get('resume_url') else 'No'}")
        print("-" * 50)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_resumes())
