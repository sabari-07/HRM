"""
Script to manually activate a user (skip email verification)
Use this for development/testing purposes only
"""
import sys
from app.core.mongodb import get_database

def activate_user(email: str):
    db = get_database()
    
    # Find user
    user = db.users.find_one({"email": email})
    if not user:
        print(f"No user found with email: {email}")
        return
    
    # Activate user
    result = db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"is_active": True}}
    )
    
    if result.modified_count > 0:
        print(f"\n✓ User {email} has been activated!")
        print("You can now log in with your email and password.")
    else:
        print(f"User {email} was already active.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        email = input("Enter email address to activate: ")
    else:
        email = sys.argv[1]
    
    activate_user(email)
