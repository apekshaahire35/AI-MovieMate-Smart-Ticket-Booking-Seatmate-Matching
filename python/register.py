from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

# -----------------------
# MongoDB connection
# -----------------------
client = MongoClient("mongodb://localhost:27017/")  # your local MongoDB
db = client["moviemate_db"]                         # database
users_collection = db["users"]                      # collection

# -----------------------
# Login route (email only)
# -----------------------
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")

    if not email:
        return jsonify({"success": False, "message": "Email required"}), 400

    # Check only by email
    user = users_collection.find_one({"email": email})

    if user:
        # ✅ User exists → redirect handled in frontend
        return jsonify({"success": True})
    else:
        # ❌ No user found
        return jsonify({"success": False, "message": "No user found with this email"}), 404

# -----------------------
# Register route
# -----------------------
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"success": False, "message": "All fields required"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"success": False, "message": "Email already registered"}), 409

    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": password
    })

    return jsonify({"success": True, "message": "User registered successfully"})

# -----------------------
# Run Flask server
# -----------------------
if __name__ == "__main__":
    app.run(debug=True, port=5001)
