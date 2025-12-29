from app.models import Donor, DonorStatus
from app.services.maps import calculate_distance_google


def find_matching_donors(db, blood_group):
    return (
        db.query(Donor)
        .filter(
            Donor.blood_group == blood_group,
            Donor.status == DonorStatus.AVAILABLE
        )
        .all()
    )


def rank_donors_by_distance(donors, user_lat, user_lon):
    ranked = []

    for donor in donors:
        if donor.latitude is None or donor.longitude is None:
            continue

        distance = calculate_distance_google(
            user_lat, user_lon,
            donor.latitude, donor.longitude
        )

        ranked.append({
            "name": donor.name,
            "email": donor.email,
            "phone": donor.phone,
            "distance_km": distance["distance_km"],
            "duration_min": distance["duration_min"]
        })

    ranked.sort(key=lambda x: x["distance_km"])
    return ranked[:5]   # Top 5 nearest donors
