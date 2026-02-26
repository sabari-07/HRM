"""
Script to clear users from MongoDB database
Use this if you need to reset the database during development
"""
from app.core.mongodb import get_database

def clear_users():
    db = get_database()
    
    # Clear users collection
    result = db.users.delete_many({})
    print(f"Deleted {result.deleted_count} users")
    
    # Clear email verification tokens
    result = db.email_verification_tokens.delete_many({})
    print(f"Deleted {result.deleted_count} email verification tokens")
    
    # Clear password reset tokens
    result = db.password_reset_tokens.delete_many({})
    print(f"Deleted {result.deleted_count} password reset tokens")
    
    print("\nDatabase cleared successfully!")
    print("You can now sign up with any email address.")

if __name__ == "__main__":
    clear_users()
