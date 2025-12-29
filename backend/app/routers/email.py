from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.services.email_reader import fetch_unread_emails
from app.services.gemini_parser import parse_blood_request
from app.services.donor_matcher import find_matching_donors, rank_donors_by_distance
from app.services.inventory_matcher import find_matching_inventory, rank_inventory_by_distance
from app.services.reply_builder import build_donor_reply, build_inventory_reply
from app.services.email_sender import send_email
from app.services.location_resolver import resolve_location
from app.models import ProcessedEmail, BloodBank
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter(prefix="/email", tags=["Email"])


class EmailResponse(BaseModel):
    sender: str
    subject: str
    parsed_data: dict
    matched_donors: List[dict]
    matched_inventory: List[dict]
    reply_message: str
    status: str


@router.get("/process", response_model=List[EmailResponse])
def process_emails(db: Session = Depends(get_db)):
    """
    Fetch unread emails, parse them, match with database, and generate responses.
    Emails are assigned to the first active blood bank (for single blood bank setup).
    """
    # Get the first active blood bank to assign emails to
    blood_bank = db.query(BloodBank).filter(BloodBank.is_active == True).first()
    if not blood_bank:
        return [{
            "sender": "system",
            "subject": "Error",
            "parsed_data": {},
            "matched_donors": [],
            "matched_inventory": [],
            "reply_message": "No active blood bank found. Please register a blood bank first.",
            "status": "error",
        }]
    
    try:
        # Fetch unread emails
        print("Starting email fetch...")
        emails = fetch_unread_emails()
        print(f"Found {len(emails)} unread emails")
        responses = []

        for email_data in emails:
            sender = email_data.get("sender")
            subject = email_data.get("subject")
            body = email_data.get("body")
            message_id = email_data.get("message_id")

            # Check if already processed
            existing = db.query(ProcessedEmail).filter(
                ProcessedEmail.message_id == message_id
            ).first()
            if existing:
                print(f"⏭️ SKIPPING (already processed): {message_id} from {sender}")
                continue

            print(f"📨 PROCESSING NEW EMAIL: {message_id} from {sender}")

            # Parse email content using Gemini
            try:
                parsed_data = parse_blood_request(body)
            except Exception as e:
                parsed_data = {"error": str(e), "blood_group": None, "location": None}

            blood_group = parsed_data.get("blood_group")
            location = parsed_data.get("location")
            urgency = parsed_data.get("urgency", "medium")

            matched_donors = []
            matched_inventory = []
            reply_message = ""

            # Geocode location to get user lat/lon for distance calculation
            user_lat, user_lon = 0, 0
            if location:
                try:
                    user_lat, user_lon = resolve_location(location)
                except Exception as e:
                    print(f"⚠️ Failed to geocode location '{location}': {e}")

            # Match with database if blood group found
            if blood_group:
                # Find matching donors
                donors = find_matching_donors(db, blood_group)
                if donors:
                    matched_donors = rank_donors_by_distance(donors, user_lat, user_lon)
                    donor_reply = build_donor_reply(matched_donors)
                    if donor_reply:
                        reply_message += donor_reply + "\n\n"

                # Find matching inventory
                inventory = find_matching_inventory(db, blood_group)
                if inventory:
                    matched_inventory_with_dist = rank_inventory_by_distance(inventory, user_lat, user_lon, db)
                    matched_inventory = [
                        {
                            "blood_group": i["blood_group"],
                            "bank": i["bank_name"],
                            "quantity": i["units"],
                            "distance_km": i["distance_km"],
                            "duration_min": i["duration_min"],
                        }
                        for i in matched_inventory_with_dist
                    ]
                    inventory_reply = build_inventory_reply(matched_inventory_with_dist)
                    if inventory_reply:
                        reply_message += inventory_reply

            # If no match found
            if not reply_message:
                reply_message = "❌ Sorry, no matching blood donors or inventory found for your request. Please try again with a valid blood group."

            # Mark email as processed
            processed = ProcessedEmail(
                message_id=message_id,
                sender=sender,
                subject=subject
            )
            db.add(processed)
            db.commit()
            print(f"✅ RECORDED: {message_id} from {sender} marked as processed for {blood_bank.name}")

            # Send reply email
            try:
                send_email(
                    to_email=sender,
                    subject=f"Re: {subject}",
                    body=reply_message
                )
                status = "success"
                print(f"📧 SENT REPLY to {sender}")
            except Exception as e:
                status = f"reply_failed: {str(e)}"
                print(f"❌ FAILED TO SEND to {sender}: {e}")

            responses.append({
                "sender": sender,
                "subject": subject,
                "parsed_data": parsed_data,
                "matched_donors": matched_donors,
                "matched_inventory": matched_inventory,
                "reply_message": reply_message,
                "status": status,
            })

        return responses

    except Exception as e:
        return [{
            "sender": "system",
            "subject": "Error",
            "parsed_data": {},
            "matched_donors": [],
            "matched_inventory": [],
            "reply_message": f"Error processing emails: {str(e)}",
            "status": "error",
        }]


@router.post("/manual-process")
def manual_process_email(
    sender: str,
    blood_group: str,
    location: str,
    db: Session = Depends(get_db)
):
    """
    Manually process an email request (for testing without Gmail).
    """
    matched_donors = []
    matched_inventory = []
    reply_message = ""

    # Geocode location to get user lat/lon for distance calculation
    user_lat, user_lon = 0, 0
    if location:
        try:
            user_lat, user_lon = resolve_location(location)
        except Exception as e:
            print(f"⚠️ Failed to geocode location '{location}': {e}")

    if blood_group:
        # Find matching donors
        donors = find_matching_donors(db, blood_group)
        if donors:
            matched_donors = rank_donors_by_distance(donors, user_lat, user_lon)
            donor_reply = build_donor_reply(matched_donors)
            if donor_reply:
                reply_message += donor_reply + "\n\n"

        # Find matching inventory
        inventory = find_matching_inventory(db, blood_group)
        if inventory:
            matched_inventory_with_dist = rank_inventory_by_distance(inventory, user_lat, user_lon, db)
            matched_inventory = [
                {
                    "blood_group": i["blood_group"],
                    "bank": i["bank_name"],
                    "quantity": i["units"],
                    "distance_km": i["distance_km"],
                    "duration_min": i["duration_min"],
                }
                for i in matched_inventory_with_dist
            ]
            inventory_reply = build_inventory_reply(matched_inventory_with_dist)
            if inventory_reply:
                reply_message += inventory_reply

    if not reply_message:
        reply_message = "❌ Sorry, no matching blood donors or inventory found for your request."

    return {
        "sender": sender,
        "blood_group": blood_group,
        "location": location,
        "matched_donors": matched_donors,
        "matched_inventory": matched_inventory,
        "reply_message": reply_message,
    }
