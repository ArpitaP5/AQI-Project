from app.database import test_db_connection
from fastapi import FastAPI, HTTPException, Request, Body
from app.schemas import Features
from app.model_utils import predict, load_model, load_location_list, get_location_list
from fastapi.middleware.cors import CORSMiddleware
from app.database import city_collection,feedback_collection
from app.schemas import CityAQI, Feedback

app = FastAPI(title="SKLearn Model API", version="1.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    load_model() 
    load_location_list()  # warm load
    test_db_connection()




@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/locations")
def get_locations():
    # Implement the logic to return all available locations
    return get_location_list()["city_to_code"]

# @app.post("/predict")
# async def predict_endpoint(payload: dict = Body(...)):
#     print("Raw payload received:", payload)
#     # Optionally, try to construct Features(**payload) here to see the error
#     return {"received": payload}

@app.post("/predict")
async def predict_endpoint(payload: Features, request: Request):
    # log the raw request body for debugging
    body = await request.body()
    print(f"Raw request body: {body.decode()}")
    print(f"Received payload for prediction: {payload}")
    try:
        preds = predict(payload)
        return {"predictions": preds}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    @app.post("/admin/add-city")
    def add_city(data: CityAQI):
        city_collection.insert_one(data.dict())
        return {"message": "City AQI data added successfully"}
    
    @app.post("/feedback")
    def submit_feedback(data: Feedback):
        feedback_collection.insert_one(data.dict())
        return {"message": "Feedback submitted successfully"}