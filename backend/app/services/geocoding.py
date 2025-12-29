import requests
import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

def geocode_location(location_text: str) -> tuple[float, float]:
    if not GOOGLE_MAPS_API_KEY:
        raise RuntimeError("GOOGLE_MAPS_API_KEY is missing")

    url = "https://maps.googleapis.com/maps/api/geocode/json"
    params = {
        "address": location_text,
        "key": GOOGLE_MAPS_API_KEY
    }

    response = requests.get(url, params=params)
    data = response.json()

    print("Geocoding response:", data)

    if data.get("status") != "OK":
        raise ValueError(f"Geocoding failed: {data.get('status')}")

    loc = data["results"][0]["geometry"]["location"]
    return loc["lat"], loc["lng"]
