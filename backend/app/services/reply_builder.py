# --------------------------------------------------
# INVENTORY REPLY
# --------------------------------------------------
def build_inventory_reply(inventory_list):
    if not inventory_list:
        return "❌ No blood banks available nearby."

    lines = ["Blood Available Near You:\n"]

    for idx, item in enumerate(inventory_list, start=1):
        lines.append(
            f"{idx}. {item['bank_name']}\n"
            f"Blood Group: {item['blood_group']}\n"
            f"Units: {item['units']}\n"
            f"Distance: {item['distance_km']:.1f} km | {item['duration_min']:.0f} mins\n"
        )

    return "\n".join(lines)


# --------------------------------------------------
# DONOR LIST REPLY (TO REQUESTER)
# --------------------------------------------------
def build_donor_reply(donors):
    if not donors:
        return None

    lines = ["🧑‍🤝‍🧑 Nearby Blood Donors:\n"]

    for idx, donor in enumerate(donors, start=1):
        lines.append(
            f"{idx}️⃣ {donor['name']}\n"
            f"📍 {donor.get('location', 'Nearby')}\n"
            f"📞 {donor['phone']}\n"
            f"🚗 {donor['distance_km']} km | {donor['duration_min']} mins\n"
        )

    lines.append(
        "\n⚠️ Please contact donors directly. "
        "Donate responsibly and verify eligibility."
    )

    return "\n".join(lines)


# --------------------------------------------------
# DONOR ALERT MESSAGE (TO DONORS – future use)
# --------------------------------------------------
def build_donor_alert_message(request_details):
    return (
        "🩸 URGENT BLOOD REQUEST\n\n"
        f"Blood Group: {request_details['blood_group']}\n"
        f"Location: {request_details['location']}\n\n"
        "If you are available to donate, please respond immediately.\n"
        "Thank you for saving a life ❤️"
    )
