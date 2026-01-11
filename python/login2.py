from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests for local frontend testing

# MongoDB setup
client = MongoClient("mongodb://localhost:27017/")  # Change if needed
db = client["moviemate_db"]
users_col = db["users"]

@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid data"}), 400

    firstName = data.get("firstName", "").strip()
    lastName  = data.get("lastName", "").strip()
    email     = data.get("email", "").strip().lower()
    phone     = data.get("phone", "").strip()
    password  = data.get("password", "")

    # Basic backend validation
    if not all([firstName, lastName, email, phone, password]):
        return jsonify({"message": "All fields are required"}), 400
    if len(password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400
    if users_col.find_one({"email": email}):
        return jsonify({"message": "Email already registered"}), 409
    if users_col.find_one({"phone": phone}):
        return jsonify({"message": "Phone number already registered"}), 409

    # Hash the password
    hashed_pwd = generate_password_hash(password)

    # Insert into DB
    users_col.insert_one({
        "firstName": firstName,
        "lastName": lastName,
        "email": email,
        "phone": phone,
        "password": password,
        "password_hash": hashed_pwd
    })

    return jsonify({"message": "Registration successful"}), 201

if __name__ == "__main__":
    app.run(debug=True)
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Allow frontend to access

# --- MongoDB Setup ---
client = MongoClient("mongodb://localhost:27017/")  # Adjust if needed
db = client["moviemate_db"]
users_col = db["users"]

# --- Register Route ---
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid data"}), 400

    firstName = data.get("firstName", "").strip()
    lastName  = data.get("lastName", "").strip()
    email     = data.get("email", "").strip().lower()
    phone     = data.get("phone", "").strip()
    password  = data.get("password", "")

    # Basic validation
    if not all([firstName, lastName, email, phone, password]):
        return jsonify({"message": "All fields are required"}), 400
    if len(password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400
    if users_col.find_one({"email": email}):
        return jsonify({"message": "Email already registered"}), 409
    if users_col.find_one({"phone": phone}):
        return jsonify({"message": "Phone number already registered"}), 409
    # Hash the password
    hashed_pwd = generate_password_hash(password)
    # Insert into DB with registration timestamp
    users_col.insert_one({
        "firstName": firstName,
        "lastName": lastName,
        "email": email,
        "phone": phone,
        "password": password,         # plaintext (not recommended)
        "password_hash": hashed_pwd,  # hashed password
        "registeredAt": datetime.utcnow()
    })
    return jsonify({"message": "Registration successful"}), 201
# --- Login Route ---
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid data"}), 400
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    user = users_col.find_one({"email": email})
    if not user:
        return jsonify({"message": "User not found"}), 404
    # Check password hash
    if not check_password_hash(user["password_hash"], password):
        return jsonify({"message": "Incorrect password"}), 401

    return jsonify({
        "message": "Login successful",
        "user": {
            "firstName": user["firstName"],
            "lastName": user["lastName"],
            "email": user["email"],
            "phone": user["phone"]
        }
    }), 200
# --- Fetch all users sorted by registration date (newest first) ---
@app.route("/users", methods=["GET"])
def get_users():
    users = list(users_col.find().sort("registeredAt", -1))  # newest first
    for u in users:
        u["_id"] = str(u["_id"])
        u.pop("password_hash", None)  # don't send password hash
    return jsonify(users)
# --- Run App ---
if __name__ == "__main__":
    app.run(debug=True, port=5000)
