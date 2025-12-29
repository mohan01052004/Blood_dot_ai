from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Donor
from app.schemas import DonorCreate, DonorOut
from app.services.location_resolver import resolve_location

router = APIRouter(prefix="/donors", tags=["Donors"])


@router.post("/", response_model=DonorOut)
def create_donor(
    donor: DonorCreate,
    db: Session = Depends(get_db)
):
    # Check duplicate phone
    existing_donor = db.query(Donor).filter(Donor.phone == donor.phone).first()
    if existing_donor:
        raise HTTPException(
            status_code=400,
            detail="Phone already registered"
        )

    # Convert location to lat/lng
    try:
        lat, lng = resolve_location(donor.location)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid donor location"
        )

    new_donor = Donor(
        name=donor.name,
        phone=donor.phone,
        email=donor.email,
        blood_group=donor.blood_group,
        location=donor.location,
        latitude=lat,
        longitude=lng
    )

    db.add(new_donor)
    db.commit()
    db.refresh(new_donor)

    return new_donor


@router.get("/", response_model=list[DonorOut])
def list_donors(db: Session = Depends(get_db)):
    return db.query(Donor).all()
