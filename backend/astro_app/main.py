
import os

from datetime import date, time
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from calculations import calculate_chart

app = FastAPI(
    title="Vedic Astrology API",
    description="Vedic astrology calculation services",
    version="1.0.0"
)

# Configure allowed frontend domains
origins = os.getenv(
    "CORS_ORIGINS",
    "https://thennadu.lovestoblog.com" //http://127.0.0.1:8080,http://localhost:8080,
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)

class BirthDetails(BaseModel):

    birth_date: date

    birth_time: time

    timezone: str = "Asia/Kolkata"

    latitude: float = Field(
        ge=-90,
        le=90
    )

    longitude: float = Field(
        ge=-180,
        le=180
    )

@app.get("/")
def home():

    return {
        "message": "Vedic Astrology API is running",
        "version": "1.0.0"
    }

@app.get("/health")
def health():

    return {
        "status": "healthy"
    }

@app.post("/api/v1/chart")
def generate_chart(data: BirthDetails):

    try:

        ZoneInfo(data.timezone)

        result = calculate_chart(
            birth_date=data.birth_date,
            birth_time=data.birth_time,
            timezone_name=data.timezone,
            latitude=data.latitude,
            longitude=data.longitude
        )

        return {
            "success": True,
            "data": result
        }

    except ZoneInfoNotFoundError:

        raise HTTPException(
            status_code=400,
            detail="Invalid timezone"
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
