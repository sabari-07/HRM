"""
Script to get the verification code for a user
Run this if you can't find the code in the console
"""
import sys
from app.core.mongodb import get_database
from datetime import datetime, timezone

def get_verification_code(email: str):
    db = get_database()
    
    # Find user
    user = db.users.find_one({"email": email})
    if not user:
        print(f"No user found with email: {email}")
        return
    
    # Find latest unused verification token
    token = db.email_verification_tokens.find_one(
        {
            "user_id": user["_id"],
            "used": False,
            "expires_at": {"$gt": datetime.now(timezone.utc)}
        },
        sort=[("created_at", -1)]
    )
    
    if not token:
        print(f"No valid verification token found for {email}")
        print("The token may have expired or been used.")
        print("Try requesting a new code from the signup page.")
        return
    
    print(f"\n{'='*50}")
    print(f"Verification Code for {email}:")
    print(f"{'='*50}")
    print(f"\n  {token['code']}\n")
    print(f"{'='*50}")
    print(f"Expires at: {token['expires_at']}")
    print(f"{'='*50}\n")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        email = input("Enter email address: ")
    else:
        email = sys.argv[1]
    
    get_verification_code(email)
