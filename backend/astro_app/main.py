
import os

from datetime import date, time
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from calculations import calculate_chart

from charts import (
    build_rasi_chart,
    build_navamsa_chart
)

from dasha import calculate_vimshottari_dasha
from datetime import datetime

app = FastAPI(
    title="Vedic Astrology API",
    description="Vedic astrology calculation services",
    version="1.0.0"
)

# Configure allowed frontend domains
origins = os.getenv(
    "CORS_ORIGINS",
    "https://thennadu.lovestoblog.com"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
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

        # ---------------------------------
        # VALIDATE TIMEZONE
        # ---------------------------------

        ZoneInfo(data.timezone)

        # ---------------------------------
        # BASE CHART CALCULATION
        # ---------------------------------

        result = calculate_chart(
            birth_date=data.birth_date,
            birth_time=data.birth_time,
            timezone_name=data.timezone,
            latitude=data.latitude,
            longitude=data.longitude
        )

        # ---------------------------------
        # RASI AND NAVAMSA CHART
        # ---------------------------------

        ascendant = result["lagna"]

        planets = result["planets"]

        rasi_chart = build_rasi_chart(
            ascendant,
            planets
        )

        navamsa_chart = build_navamsa_chart(
            ascendant,
            planets
        )

        # ---------------------------------
        # VIMSHOTTARI DASHA
        # ---------------------------------

        birth_datetime = datetime.fromisoformat(
            result["birth_details"]["utc_datetime"]
        )

        moon = next(
            planet for planet in planets
            if planet["planet"] == "Moon"
        )

        dasha = calculate_vimshottari_dasha(
            moon_longitude=moon["longitude"],
            birth_datetime=birth_datetime
        )

        # ---------------------------------
        # ADD RESULTS TO API RESPONSE
        # ---------------------------------

        result["rasi_chart"] = rasi_chart

        result["navamsa_chart"] = navamsa_chart

        result["vimshottari_dasha"] = dasha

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
