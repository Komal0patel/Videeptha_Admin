import pymongo
import os

def check_banners():
    mongo_uri = "mongodb://admin:S_99_chi_231999@187.77.186.154:27019/ecommerce_db?authSource=admin"
    db_name = "ecommerce_db"
    try:
        client = pymongo.MongoClient(mongo_uri)
        db = client[db_name]
        banners_col = db['banners']
        
        count = banners_col.count_documents({})
        print(f"Total banners in collection 'banners': {count}")
        
        banners = list(banners_col.find())
        for idx, b in enumerate(banners):
            print(f"{idx+1}. Title: {b.get('title')} | ID: {str(b.get('_id'))} | Active: {b.get('is_active')}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_banners()
