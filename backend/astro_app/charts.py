
SIGNS = [
    "Mesha", "Rishabha", "Mithuna", "Kataka",
    "Simha", "Kanya", "Tula", "Vrischika",
    "Dhanus", "Makara", "Kumbha", "Meena"
]

NAVAMSA_SIZE = 30.0 / 9.0


def normalize(longitude):
    return longitude % 360.0


def get_sign_index(longitude):
    return int(normalize(longitude) // 30)


def get_navamsa_sign(longitude):

    longitude = normalize(longitude)

    # Each Navamsa division is 3 degrees 20 minutes
    navamsa_number = int(
        longitude / NAVAMSA_SIZE
    )

    # Each Navamsa division corresponds to one
    # zodiac sign, cycling through all 12 signs.
    return navamsa_number % 12


def build_chart(ascendant, planets, chart_type="D1"):

    if chart_type == "D1":
        get_chart_sign = get_sign_index

    elif chart_type == "D9":
        get_chart_sign = get_navamsa_sign

    else:
        raise ValueError("Unsupported chart type")

    asc_sign = get_chart_sign(
        ascendant["longitude"]
    )

    houses = []

    for index, sign in enumerate(SIGNS):

        house_number = (
            (index - asc_sign) % 12
        ) + 1

        houses.append({
            "sign": sign,
            "sign_number": index + 1,
            "house": house_number,
            "occupants": []
        })

    # Place Lagna
    houses[asc_sign]["occupants"].append("Lagna")

    # Place planets
    for planet in planets:

        sign_index = get_chart_sign(
            planet["longitude"]
        )

        houses[sign_index]["occupants"].append(
            planet["planet"]
        )

    return {
        "chart_type": chart_type,
        "ascendant_sign": SIGNS[asc_sign],
        "houses": houses
    }


def build_rasi_chart(ascendant, planets):

    return build_chart(
        ascendant,
        planets,
        "D1"
    )


def build_navamsa_chart(ascendant, planets):

    return build_chart(
        ascendant,
        planets,
        "D9"
    )
