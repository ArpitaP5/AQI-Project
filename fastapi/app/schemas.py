from pydantic import BaseModel, Field
from typing import List, Dict

class CityAQI(BaseModel):
    city: str
    aqi_mean: float
    aqi_std: float

class Feedback(BaseModel):
    name: str
    message: str

PREDICTOR_COLUMNS: List[str] = [
    "hour",
    "dayofmonth",
    "dayofweek",
    "dayofyear",
    "weekofyear",
    "month",
    "quarter",
    "year",
    "aqi_lag_24h",
    "aqi_lag_168h",
    "aqi_lag_8760h",
    "aqi_lag_17520h",
    "aqi_roll_mean_24h",
    "aqi_roll_std_24h",
    "aqi_roll_mean_168h",
    "aqi_roll_std_168h",
    "aqi_roll_mean_720h",
    "location_code",
]

class Features(BaseModel):
    hour: int = Field(..., ge=0, le=23)
    dayofmonth: int = Field(..., ge=1, le=31)
    dayofweek: int = Field(..., ge=0, le=6)
    dayofyear: int = Field(..., ge=1, le=366)
    weekofyear: int = Field(..., ge=1, le=53)
    month: int = Field(..., ge=1, le=12)
    quarter: int = Field(..., ge=1, le=4)
    year: int = Field(..., ge=2000)
    aqi_lag_24h: float
    aqi_lag_168h: float
    aqi_lag_8760h: float
    aqi_lag_17520h: float
    aqi_roll_mean_24h: float
    aqi_roll_std_24h: float
    aqi_roll_mean_168h: float
    aqi_roll_std_168h: float
    aqi_roll_mean_720h: float
    location_code: int = Field(..., ge=0)

    def to_row(self) -> Dict[str, float]:
        return {column: getattr(self, column) for column in PREDICTOR_COLUMNS}
