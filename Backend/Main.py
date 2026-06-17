from flask import Flask, jsonify, request, send_file
from gtts import gTTS
from flask_cors import CORS
from pymongo import MongoClient
import random
from datetime import datetime
import io

app = Flask(__name__)
CORS(app)

# --- MongoDB Setup ---
MONGO_URI = "mongodb+srv://220701095_db_user:Jagan9597@cluster0.oj6ax5e.mongodb.net/LexiTamil?retryWrites=true&w=majority"
client = MongoClient(MONGO_URI)

db = client["LexiTamil"]

# Collections
pickword_collection = db["pickword_questions"]
dragword_col = db["dragword_questions"]
error_col = db["error_questions"]
game_scores = db["game_scores"] 
leaderboard = db["leaderboard"] 

print("✅ MongoDB Connected")

# --- Routes ---

@app.route("/api/pickword")
def pickword():
    q = list(pickword_collection.aggregate([{ "$sample": { "size": 1 } }]))[0]
    options = q["wrong"] + [q["correct"]]
    random.shuffle(options)

    return jsonify({
        "roman": q["roman"],
        "options": options,
        "answer": q["correct"]
    })

@app.route("/api/dragword", methods=["GET"])
def dragword():
    doc = list(dragword_col.aggregate([{ "$sample": { "size": 1 } }]))

    if not doc:
        return jsonify({"error": "No dragword data"}), 404

    q = doc[0]
    parts = q["parts"][:]
    random.shuffle(parts)   

    return jsonify({
        "answer": q["answer"],
        "parts": parts
    })

@app.route("/api/errorword", methods=["GET"])
def get_error_question():
    doc = list(error_col.aggregate([{ "$sample": { "size": 1 } }]))

    if not doc:
        return jsonify({"error": "No error questions found"}), 404

    q = doc[0]

    return jsonify({
        "sentence": q["sentence"],
        "wrong_word": q["wrong"],
        "correct_word": q["correct"]
    })

@app.route("/api/speakword")
def speakword():
    doc = list(error_col.aggregate([{ "$sample": { "size": 1 } }]))

    if not doc:
        return jsonify({"error": "no words"}), 404

    q = doc[0]

    return jsonify({
        "phonetic": q["wrong"],
        "tamil": q["correct"]
    })

@app.route("/api/speak_tamil", methods=["POST"])
def speak_tamil():
    try:
        data = request.json
        text = data.get("text")

        if not text:
            return jsonify({"error": "No text provided"}), 400
      
        tts = gTTS(text=text, lang='ta')
      
        memory_file = io.BytesIO()
        tts.write_to_fp(memory_file)
        memory_file.seek(0) 
   
        return send_file(memory_file, mimetype="audio/mpeg")
        
    except Exception as e:
        print(f"TTS Error: {e}")
        return jsonify({"error": "Failed to generate audio"}), 500

@app.route("/api/save_score", methods=["POST"])
def save_score():
    data = request.json

    # FIX 1: Strip whitespace and uppercase the username immediately
    username = str(data.get("username", "Unknown")).strip().upper()
    game = data.get("game", "Unknown")
    
    # FIX 2: Force the score to be an integer. 
    # If the frontend accidentally sends a string, this fixes it before saving.
    try:
        score = int(data.get("score", 0))
    except ValueError:
        score = 0

    now = datetime.now()

    game_scores.insert_one({   
        "username": username,
        "game": game,
        "score": score,
        "date": now.strftime("%Y-%m-%d"),
        "time": now.strftime("%H:%M:%S")
    })

    return jsonify({"message": "score saved"})

@app.route("/api/dashboard/<username>")
def dashboard(username):
    
    games = list(
        game_scores.find({"username": username.upper()}, {"_id": 0})
    )

    total = sum(g["score"] for g in games)

    return jsonify({
        "total_score": total,
        "games": games
    })

@app.route("/api/leaderboard", methods=["GET"])
def get_leaderboard():
    try:
        pipeline = [
            {
                # FIX 3: Catch any old data that was saved incorrectly. 
                # This safely converts old string scores to ints and forces all names uppercase during aggregation.
                "$addFields": {
                    "upperUsername": { "$toUpper": "$username" },
                    "numericScore": { "$toInt": "$score" } 
                }
            },
            {
                "$group": {
                    "_id": "$upperUsername", 
                    "totalScore": {"$sum": "$numericScore"}
                }
            },
            {
                "$sort": {"totalScore": -1} 
            },
            {
                "$project": {
                    "_id": 0,
                    "username": "$_id",
                    "score": "$totalScore"
                }
            }
        ]
        
        results = list(game_scores.aggregate(pipeline))
        return jsonify(results)
    except Exception as e:
        print(f"Leaderboard Error: {e}")
        return jsonify({"error": "Could not fetch leaderboard"}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)