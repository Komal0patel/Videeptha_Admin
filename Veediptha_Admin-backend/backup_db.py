import pymongo
import sys
import os
from pathlib import Path


def copy_mongodb_database(uri, source_db_name, target_db_name):
    try:
        # Connect to MongoDB using the URI
        client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=10000)
        
        # Check if connection is valid
        client.server_info()
        
        source_db = client[source_db_name]
        target_db = client[target_db_name]
        
        # Get all collection names
        collections = source_db.list_collection_names()
        
        if not collections:
            print(f"Error: Source database '{source_db_name}' is empty or does not exist.")
            return

        print(f"Starting copy from '{source_db_name}' to '{target_db_name}'...")
        
        # Drop target if it already exists to ensure a clean copy
        client.drop_database(target_db_name)
        
        for collection_name in collections:
            print(f"Copying collection: {collection_name}")
            
            # Get all documents from the source collection
            documents = list(source_db[collection_name].find())
            
            if documents:
                # Insert documents into the target collection
                target_db[collection_name].insert_many(documents)
            else:
                # Create empty collection if it was empty in source
                target_db.create_collection(collection_name)
                
        print(f"Success! Database '{source_db_name}' has been copied to '{target_db_name}'.")

    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    # Settings based on your Django config
    URI = "mongodb://admin:S_99_chi_231999@187.77.186.154:27017/"
    SOURCE = "ecommerce_db"
    TARGET = "ecommerce_db_backup"
    
    copy_mongodb_database(URI, SOURCE, TARGET)
