import os
import pymongo
from bson import ObjectId

# MONGODB_URI from local .env
MONGODB_URI = "mongodb://admin:S_99_chi_231999@187.77.186.154:27019/ecommerce_db?authSource=admin"

try:
    client = pymongo.MongoClient(MONGODB_URI)
    db = client.get_database('ecommerce_db')
    users_col = db.get_collection('auth_user')
    
    email = "ddevelop776@gmail.com"
    user = users_col.find_one({"email": {"$regex": f"^{email}$", "$options": "i"}})
    
    if user:
        print(f"User Found: {user.get('email')}")
        print(f"ID: {user.get('_id')}")
        print(f"Is Staff: {user.get('is_staff')}")
        print(f"Is Superuser: {user.get('is_superuser')}")
        print(f"Is Active: {user.get('is_active')}")
        
        # Check profile
        profiles_col = db.get_collection('accounts_admin_profile')
        profile = profiles_col.find_one({"user_id": user.get('_id')})
        if profile:
            print(f"Admin Profile Found: {profile.get('user_type')}")
        else:
            print("Admin Profile NOT FOUND")
            
    else:
        print(f"User {email} NOT FOUND in database.")
        
except Exception as e:
    print(f"Error connecting to DB: {e}")
