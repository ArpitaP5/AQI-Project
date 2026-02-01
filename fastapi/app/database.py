print("DB file loaded")
from pymongo import MongoClient
import os
from dotenv import load_dotenv
load_dotenv()
MONGO_URL =os.getenv("MONGO_URL","mongodb://localhost:27017")
client=MongoClient(MONGO_URL)
db=client["aqi_database"]
city_collection=db["city_aqi"]
feedback_collection=db["feedback"]

def test_db_connection():
    try:
        client.admin.command('ping')
        print("MongoDB connecte successfully")
    except Exception as e:
        print("connection failed:",e)