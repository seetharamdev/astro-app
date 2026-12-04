
from datetime import datetime, timedelta, timezone

NAKSHATRA_SIZE = 360.0 / 27.0

DASHA_YEARS = {
    "Ketu": 7,
    "Venus": 20,
    "Sun": 6,
    "Moon": 10,
    "Mars": 7,
    "Rahu": 18,
    "Jupiter": 16,
    "Saturn": 19,
    "Mercury": 17
}

DASHA_ORDER = [
    "Ketu",
    "Venus",
    "Sun",
    "Moon",
    "Mars",
    "Rahu",
    "Jupiter",
    "Saturn",
    "Mercury"
]

TOTAL_YEARS = 120
DAYS_PER_YEAR = 365.25

NAKSHATRA_LORDS = [
    DASHA_ORDER[i % 9]
    for i in range(27)
]


def add_years_as_days(start, years):

    return start + timedelta(
        days=years * DAYS_PER_YEAR
    )


def get_next_lord(lord):

    index = DASHA_ORDER.index(lord)

    return DASHA_ORDER[
        (index + 1) % 9
    ]


def get_dasha_start_info(moon_longitude):

    moon_longitude = moon_longitude % 360

    nakshatra_index = int(
        moon_longitude / NAKSHATRA_SIZE
    )

    position_in_nakshatra = (
        moon_longitude
        - nakshatra_index * NAKSHATRA_SIZE
    )

    remaining_fraction = (
        NAKSHATRA_SIZE - position_in_nakshatra
    ) / NAKSHATRA_SIZE

    nakshatra_lord = NAKSHATRA_LORDS[
        nakshatra_index
    ]

    total_dasha_years = DASHA_YEARS[
        nakshatra_lord
    ]

    balance_years = (
        total_dasha_years * remaining_fraction
    )

    elapsed_years = (
        total_dasha_years - balance_years
    )

    return {
        "nakshatra_number": nakshatra_index + 1,
        "nakshatra_lord": nakshatra_lord,
        "position_in_nakshatra": position_in_nakshatra,
        "remaining_fraction": remaining_fraction,
        "mahadasha_years": total_dasha_years,
        "balance_years": balance_years,
        "elapsed_years": elapsed_years
    }


def build_sub_periods(
    parent_lord,
    parent_years,
    parent_start,
    level=2
):

    periods = []

    current_lord = parent_lord

    current_start = parent_start

    for _ in range(9):

        child_years = (
            parent_years
            * DASHA_YEARS[current_lord]
            / TOTAL_YEARS
        )

        current_end = add_years_as_days(
            current_start,
            child_years
        )

        periods.append({
            "lord": current_lord,
            "duration_years": round(
                child_years, 6
            ),
            "start": current_start.isoformat(),
            "end": current_end.isoformat()
        })

        current_start = current_end

        current_lord = get_next_lord(
            current_lord
        )

    return periods


def calculate_vimshottari_dasha(
    moon_longitude,
    birth_datetime
):

    if birth_datetime.tzinfo is None:
        raise ValueError(
            "birth_datetime must be timezone-aware"
        )

    birth_datetime = birth_datetime.astimezone(
        timezone.utc
    )

    info = get_dasha_start_info(
        moon_longitude
    )

    starting_lord = info["nakshatra_lord"]

    first_start = add_years_as_days(
        birth_datetime,
        -info["elapsed_years"]
    )

    mahadashas = []

    current_lord = starting_lord

    current_start = first_start

    for index in range(9):

        years = DASHA_YEARS[current_lord]

        current_end = add_years_as_days(
            current_start,
            years
        )

        # Generate Antardasha periods
        antardashas = build_sub_periods(
            current_lord,
            years,
            current_start
        )

        mahadashas.append({
            "lord": current_lord,
            "duration_years": years,
            "start": current_start.isoformat(),
            "end": current_end.isoformat(),
            "antardashas": antardashas
        })

        current_start = current_end

        current_lord = get_next_lord(
            current_lord
        )

    # Birth balance of first Mahadasha
    return {
        "system": "Vimshottari",
        "nakshatra_number": info["nakshatra_number"],
        "nakshatra_lord": starting_lord,
        "balance_at_birth_years": round(
            info["balance_years"], 6
        ),
        "mahadashas": mahadashas
    }
