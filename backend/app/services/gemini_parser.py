import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

MODEL_NAME = "models/gemini-2.5-flash"
model = genai.GenerativeModel(MODEL_NAME)


def parse_blood_request(email_text: str) -> dict:
    prompt = f"""
You are an information extraction system.

Extract the following fields from the email below.
Return ONLY valid JSON. Do not add explanation.

Fields:
- blood_group (example: O+, A-, AB+)
- location (city / area / pincode if present)
- urgency (low / medium / high)

Email:
\"\"\"
{email_text}
\"\"\"
"""

    response = model.generate_content(prompt)

    raw = response.text.strip()

    # Safety cleanup (Gemini sometimes wraps ```json)
    if raw.startswith("```"):
        raw = raw.replace("```json", "").replace("```", "").strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        raise RuntimeError(f"Gemini returned invalid JSON:\n{raw}")
