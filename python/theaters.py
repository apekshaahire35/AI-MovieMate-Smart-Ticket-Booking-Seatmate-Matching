from flask import Flask, render_template, jsonify
from pymongo import MongoClient

app = Flask(__name__)

client = MongoClient("mongodb://localhost:27017/")
db = client["moviemate"]
theaters_collection = db["theaters"]

@app.route("/api/theaters")
def get_theaters():
    theaters = list(theaters_collection.find({}, {"_id": 0}))  # Exclude MongoDB _id
    return jsonify(theaters)

@app.route("/theaters")
def theaters_page():
    return render_template("theaters.html")  # your current HTML page
