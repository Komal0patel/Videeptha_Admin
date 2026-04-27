import pymongo
import os
from dotenv import load_dotenv

def check_banners():
    # Try to get MongoDB URI from environment or use default
    mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
    try:
        client = pymongo.MongoClient(mongo_uri)
        db = client.get_database('videeptha') or client.get_database()
        banners_col = db['banners']
        
        count = banners_col.count_documents({})
        print(f"Total banners in collection 'banners': {count}")
        
        banners = list(banners_col.find())
        for idx, b in enumerate(banners):
            print(f"{idx+1}. Title: {b.get('title')} | ID: {b.get('_id')} | Active: {b.get('is_active')}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_banners()
