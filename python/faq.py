from flask import Flask, request, jsonify

app = Flask(__name__)

# Dummy FAQ list (can be extended)
faq_list = [
    "How to Know if a Movie is Suitable for Children?",
    "What Formats are Available for Movies?",
    "What Languages are Available for Movies?",
    "How Can I Watch a Movie Trailer Before Booking?",
    "How to Check Movie Reviews?",
    "Can I Watch Regional or International Movies?",
    "How Can I Get Notified About Upcoming Movie Releases?",
    "How to Find the Runtime of a Movie?",
    "Can I Book Tickets for Special Formats Like Dolby Atmos or 4DX?",
    "How to See Movie Cast and Crew Details?",
    "How to Book IMAX or 4DX Shows?",
    "Do 3D Movies Include Glasses?",
    "How to Find Movies in My Favourite Genre?"
]

@app.route("/search")
def search():
    query = request.args.get("q", "").lower()
    results = [faq for faq in faq_list if query in faq.lower()]
    return jsonify(results)

if __name__ == "__main__":
    app.run(debug=True)
