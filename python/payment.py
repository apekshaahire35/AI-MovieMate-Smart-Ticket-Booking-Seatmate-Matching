from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
import os, datetime, random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
# from datetime import datetime

EMAIL_USER = "ahireapeksha35@gmail.com"     # <-- your Gmail
EMAIL_PASS = "jtab laus kqnr npdm"       # <-- 16-digit App Password


app = Flask(__name__)
CORS(app)

BASE_URL = "http://127.0.0.1:5002"
TICKET_DIR = "tickets"
os.makedirs(TICKET_DIR, exist_ok=True)

client = MongoClient("mongodb://localhost:27017/")
db = client["moviemate_db"]
payment_collection = db["payment"]
otp_sessions = db["otp_sessions"]

# Request OTP
# @app.route("/request_otp", methods=["POST"])
# def request_otp():
#     data = request.json
#     phone = data.get("phone")
#     if not phone:
#         return jsonify({"ok": False, "error": "Phone number required"})
#     otp = str(random.randint(100000, 999999))
#     session_id = str(random.randint(10000000, 99999999))
#     otp_sessions.insert_one({
#         "phone": phone,
#         "otp": otp,
#         "session_id": session_id,
#         "created_at": datetime.datetime.now()
#     })
#     print(f"OTP for {phone}: {otp}")  # for testing
#     return jsonify({"ok": True, "session_id": session_id, "otp": otp})

@app.route("/request_otp", methods=["POST"])
def request_otp():
    data = request.json
    name = data.get("name")
    email = data.get("email")

    if not name or not email:
        return jsonify({"ok": False, "error": "Name and Email required"})

    otp = str(random.randint(100000, 999999))
    session_id = str(random.randint(10000000, 99999999))

    # Save session in DB
    otp_sessions.insert_one({
        "email": email,
        "otp": otp,
        "session_id": session_id,
        "created_at": datetime.datetime.now()
    })

    # --- Send OTP via Gmail ---
    try:
        msg = MIMEMultipart()
        msg['From'] = EMAIL_USER
        msg['To'] = email
        msg['Subject'] = "Your MovieMate OTP Code"
        body = f"Hello {name},\n\nYour OTP for MovieMate payment is: {otp}\n\nThis OTP is valid for 5 minutes."
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASS)
        server.sendmail(EMAIL_USER, email, msg.as_string())
        server.quit()
    except Exception as e:
        return jsonify({"ok": False, "error": f"Failed to send email: {str(e)}"})

    return jsonify({"ok": True, "session_id": session_id})


# Verify OTP and book
# @app.route("/verify_otp_and_book", methods=["POST"])
# def verify_otp_and_book():
#     data = request.json
#     phone = data.get("phone")
#     otp = data.get("otp")
#     session_id = data.get("session_id")
#     session = otp_sessions.find_one({"phone": phone, "session_id": session_id})
#     if not session:
#         return jsonify({"ok": False, "error": "Invalid session"})
#     if session["otp"] != otp:
#         return jsonify({"ok": False, "error": "Invalid OTP"})
#     payment_collection.insert_one(data)
#     ticket_filename = f"ticket_{int(datetime.datetime.now().timestamp())}.pdf"
#     ticket_link = f"{BASE_URL}/ticket/{ticket_filename}"
#     otp_sessions.delete_one({"_id": session["_id"]})
#     return jsonify({"ok": True, "ticket_link": ticket_link})

@app.route("/verify_otp_and_book", methods=["POST"])
def verify_otp_and_book():
    data = request.json
    email = data.get("email")
    otp = data.get("otp")
    session_id = data.get("session_id")

    # Look up OTP session by email
    session = otp_sessions.find_one({"email": email, "session_id": session_id})
    if not session:
        return jsonify({"ok": False, "error": "Invalid session"})
    if session["otp"] != otp:
        return jsonify({"ok": False, "error": "Invalid OTP"})

    # Proceed with booking
    payment_collection.insert_one(data)
    ticket_filename = f"ticket_{int(datetime.datetime.now().timestamp())}.pdf"
    ticket_link = f"{BASE_URL}/ticket/{ticket_filename}"
    otp_sessions.delete_one({"_id": session["_id"]})

    # booking_date = datetime.now().strftime("%d %b %Y, %I:%M %p")  # e.g., 09 Oct 2025, 07:45 PM


    

    return jsonify({"ok": True, "ticket_link": ticket_link})


@app.route("/ticket/<filename>")
def serve_ticket(filename):
    return send_from_directory(TICKET_DIR, filename)

if __name__ == "__main__":
    app.run(port=5002, debug=True)
