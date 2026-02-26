from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from typing import Optional
from app.core.config import get_settings

settings = get_settings()

# Async MongoDB client for FastAPI
async_client: Optional[AsyncIOMotorClient] = None
async_db = None

# Sync MongoDB client for non-async operations
sync_client: Optional[MongoClient] = None
sync_db = None


def get_database():
    """Get sync MongoDB database instance"""
    global sync_client, sync_db
    if sync_db is None:
        sync_client = MongoClient(settings.mongodb_url)
        sync_db = sync_client[settings.mongodb_db_name]
    return sync_db


async def get_async_database():
    """Get async MongoDB database instance"""
    global async_client, async_db
    if async_db is None:
        async_client = AsyncIOMotorClient(settings.mongodb_url)
        async_db = async_client[settings.mongodb_db_name]
    return async_db


async def connect_to_mongo():
    """Connect to MongoDB on startup"""
    global async_client, async_db
    async_client = AsyncIOMotorClient(settings.mongodb_url)
    async_db = async_client[settings.mongodb_db_name]
    print(f"Connected to MongoDB: {settings.mongodb_db_name}")


async def close_mongo_connection():
    """Close MongoDB connection on shutdown"""
    global async_client
    if async_client:
        async_client.close()
        print("Closed MongoDB connection")


def init_collections():
    """Initialize MongoDB collections with indexes"""
    db = get_database()
    
    # Users collection
    users = db.users
    users.create_index("email", unique=True)
    users.create_index("google_id")
    
    # Organizations collection
    organizations = db.organizations
    organizations.create_index("slug", unique=True)
    organizations.create_index("owner_user_id")
    
    # Org Memberships collection
    org_memberships = db.org_memberships
    org_memberships.create_index([("user_id", 1), ("org_id", 1)], unique=True)
    org_memberships.create_index("org_id")
    
    # Jobs collection
    jobs = db.jobs
    jobs.create_index("org_id")
    jobs.create_index("status")
    jobs.create_index("created_at")
    
    # Candidates collection
    candidates = db.candidates
    candidates.create_index("org_id")
    candidates.create_index("email")
    
    # Applications collection
    applications = db.applications
    applications.create_index("org_id")
    applications.create_index("candidate_id")
    applications.create_index("job_id")
    
    # Tasks collection
    tasks = db.tasks
    tasks.create_index("org_id")
    tasks.create_index("assignee_id")
    tasks.create_index("created_by_id")
    
    # Calendar Events collection
    calendar_events = db.calendar_events
    calendar_events.create_index("org_id")
    calendar_events.create_index("start_datetime")
    
    # Activity Logs collection
    activity_logs = db.activity_logs
    activity_logs.create_index("org_id")
    activity_logs.create_index("created_at")
    
    # Notifications collection
    notifications = db.notifications
    notifications.create_index("org_id")
    notifications.create_index("user_id")
    notifications.create_index("created_at")
    
    print("MongoDB collections initialized with indexes")
