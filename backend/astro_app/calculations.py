
import swisseph as swe
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
import threading

# Swiss Ephemeris settings
swe.set_sid_mode(swe.SIDM_LAHIRI)

# Protect Swiss Ephemeris global state during calculations
calculation_lock = threading.Lock()

SIGNS = [
    "Mesha", "Rishabha", "Mithuna", "Kataka",
    "Simha", "Kanya", "Tula", "Vrischika",
    "Dhanus", "Makara", "Kumbha", "Meena"
]

NAKSHATRAS = [
    "Ashwini", "Bharani", "Krittika", "Rohini",
    "Mrigashira", "Arudra", "Punarvasu", "Pushya",
    "Ashlesha", "Magha", "Purva Phalguni",
    "Uttara Phalguni", "Hasta", "Chitra",
    "Swati", "Vishakha", "Anuradha", "Jyeshta",
    "Moola", "Purva Ashadha", "Uttara Ashadha",
    "Shravana", "Dhanishta", "Shatabhisha",
    "Purva Bhadrapada", "Uttara Bhadrapada",
    "Revati"
]

PLANETS = {
    "Sun": swe.SUN,
    "Moon": swe.MOON,
    "Mars": swe.MARS,
    "Mercury": swe.MERCURY,
    "Jupiter": swe.JUPITER,
    "Venus": swe.VENUS,
    "Saturn": swe.SATURN,
    "Rahu": swe.MEAN_NODE #"Rahu": swe.TRUE_NODE
}

SIGN_SIZE = 30.0
NAKSHATRA_SIZE = 360.0 / 27.0
PADA_SIZE = NAKSHATRA_SIZE / 4

def normalize(degree):
    return degree % 360.0

def get_sign(longitude):
    return int(normalize(longitude) // SIGN_SIZE)

def get_nakshatra(longitude):
    longitude = normalize(longitude)

    index = int(longitude // NAKSHATRA_SIZE)

    position = longitude % NAKSHATRA_SIZE

    pada = int(position // PADA_SIZE) + 1

    return {
        "name": NAKSHATRAS[index],
        "number": index + 1,
        "pada": pada
    }

def get_planet_details(name, longitude, ascendant_sign, speed=None):
    longitude = normalize(longitude)

    sign_index = get_sign(longitude)

    return {
        "planet": name,
        "longitude": round(longitude, 6),
        "sign": SIGNS[sign_index],
        "sign_number": sign_index + 1,
        "degree_in_sign": round(
            longitude % SIGN_SIZE, 6
        ),
        "house": (
            (sign_index - ascendant_sign) % 12
        ) + 1,
        "nakshatra": get_nakshatra(longitude),
         "retrograde": (
                    speed < 0 if speed is not None
                        else name in ("Rahu", "Ketu")
                    )
    }

def calculate_chart(
    birth_date,
    birth_time,
    timezone_name,
    latitude,
    longitude
):

    local_datetime = datetime.combine(
        birth_date,
        birth_time
    )

    local_datetime = local_datetime.replace(
        tzinfo=ZoneInfo(timezone_name)
    )

    utc_datetime = local_datetime.astimezone(timezone.utc)

    decimal_hour = (
        utc_datetime.hour
        + utc_datetime.minute / 60
        + utc_datetime.second / 3600
    )

    with calculation_lock:

        jd = swe.julday(
            utc_datetime.year,
            utc_datetime.month,
            utc_datetime.day,
            decimal_hour
        )

        flags = (
            swe.FLG_MOSEPH
            | swe.FLG_SIDEREAL
            | swe.FLG_SPEED
        )

        # Whole-sign house system
        cusps, ascmc = swe.houses_ex(
            jd,
            latitude,
            longitude,
            b"W",
            swe.FLG_SIDEREAL
        )

        ascendant = normalize(ascmc[0])

        ascendant_sign = get_sign(ascendant)

        ascendant_details = get_planet_details(
            "Lagna",
            ascendant,
            ascendant_sign
        )

        planets = []

        for name, planet_id in PLANETS.items():

            result, retflag = swe.calc_ut(
                jd,
                planet_id,
                flags
            )

            planet_longitude = result[0]
            speed = result[3]

            planets.append(
                get_planet_details(
                    name,
                    planet_longitude,
                    ascendant_sign,
                    speed
                )
            )

        # Ketu is exactly opposite Rahu
        rahu = next(
            p for p in planets
            if p["planet"] == "Rahu"
        )

        ketu_longitude = normalize(
            rahu["longitude"] + 180
        )

        planets.append(
            get_planet_details(
                "Ketu",
                ketu_longitude,
                ascendant_sign
            )
        )

    return {
        "birth_details": {
            "date": str(birth_date),
            "time": str(birth_time),
            "timezone": timezone_name,
            "latitude": latitude,
            "longitude": longitude,
            "utc_datetime": utc_datetime.isoformat()
        },
        "calculation_settings": {
            "zodiac": "Sidereal",
            "ayanamsa": "Lahiri",
            "house_system": "Whole Sign",
            "ephemeris": "Moshier"
        },
        "lagna": ascendant_details,
        "planets": planets       
}