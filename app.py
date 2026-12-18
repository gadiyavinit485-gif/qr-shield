import os
from flask import Flask, request, jsonify, render_template
import cv2
import numpy as np
from engine import analyze

app = Flask(__name__, static_folder="public", static_url_path="")

# Vercel sets the VERCEL variable. Network checks run only on your own laptop.
USE_NET = os.environ.get("VERCEL") is None


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/analyze")
def analyze_text():
    text = request.args.get("text", "")
    if text == "":
        return jsonify({"error": "No text given"}), 400
    return jsonify(analyze(text, network=USE_NET))


@app.route("/upload", methods=["POST"])
def upload():
    file = request.files.get("qr_image")
    if file is None or file.filename == "":
        return jsonify({"error": "No image was uploaded"}), 400

    data = np.frombuffer(file.read(), np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if image is None:
        return jsonify({"error": "This file is not a readable image"}), 400

    text, points, _ = cv2.QRCodeDetector().detectAndDecode(image)
    if text == "":
        return jsonify({"error": "No QR code found in this image"}), 400

    return jsonify(analyze(text, network=USE_NET))


@app.route("/analyze-text", methods=["POST"])
def analyze_post():
    body = request.get_json(silent=True) or {}
    text = body.get("text", "")
    if text.strip() == "":
        return jsonify({"error": "No text given"}), 400
    return jsonify(analyze(text, network=USE_NET))


if __name__ == "__main__":
    app.run(debug=True)