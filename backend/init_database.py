"""
Initialize the SQLite database with all tables
Run this script to create the database schema
"""
from app.core.database import Base, engine
from app.models import user, job, task, activity, notification

def init_db():
    print("Creating database tables...")
    
    # Import all models to ensure they're registered with Base
    # This is important for SQLAlchemy to know about all tables
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    print("✓ Database tables created successfully!")
    print("\nTables created:")
    for table in Base.metadata.sorted_tables:
        print(f"  - {table.name}")

if __name__ == "__main__":
    init_db()
