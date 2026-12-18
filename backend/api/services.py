import requests
from datetime import datetime, timedelta, timezone

def get_outward_postcode(postcode):
    return postcode.split()[0]

def get_time_range():
    now = datetime.now(timezone.utc)

    twelve_hours_before = now - timedelta(hours=12)
    twelve_hours_ahead = now + timedelta(hours=12)

    start = twelve_hours_before.strftime("%Y-%m-%dT%H:%MZ")
    end = twelve_hours_ahead.strftime("%Y-%m-%dT%H:%MZ")

    return start, end

def fetch_carbon_intensity(postcode):
    start, end = get_time_range()
    is_regional = bool(postcode and postcode.strip())

    if not is_regional:
        url = f"https://api.carbonintensity.org.uk/intensity/{start}/{end}"
    else:
        outward_postcode = get_outward_postcode(postcode)
        url = f"https://api.carbonintensity.org.uk/regional/intensity/{start}/{end}/postcode/{outward_postcode}"

    response = requests.get(url, timeout=10)
    response.raise_for_status()

    payload = response.json()

    if not is_regional:
        slots = payload["data"]
        region_name = None
    else:
        slots = payload["data"]["data"]
        region_name = payload["data"]["shortname"]

    return {"data": slots, "region": region_name}

# Carbon intensity with postcode. Combine with above (if/else) when ready

def fetch_carbon_intensity_postcode(postcode):

    return

TARIFF_NAME = "Agile Octopus (London - Region C)"
OCTOPUS_AGILE_URL = (
    "https://api.octopus.energy/v1/products/AGILE-24-10-01/"
    "electricity-tariffs/E-1R-AGILE-24-10-01-C/standard-unit-rates/"
)

def fetch_electricity_prices():
    start, end = get_time_range()

    response = requests.get(
        OCTOPUS_AGILE_URL,
        params={"period_from": start, "period_to": end},
        timeout=10,
    )
    response.raise_for_status()

    raw_results = response.json().get("results", [])

    # Octopus API returns newest-first. Sorts oldest-first to match Carbon Intensity
    raw_results.sort(key=lambda slot: slot["valid_from"])

    prices = [
        {
            "valid_from": slot["valid_from"],
            "valid_to": slot["valid_to"],
            "price_inc_vat": round(slot["value_inc_vat"], 2),
        }
        for slot in raw_results
    ]

    return {
        "tariff": TARIFF_NAME,
        "prices": prices,
    }


