from flask import Flask, jsonify, render_template, request

from checker import STATES, TYPES, check_list

# public/ holds CSS and JS. Flask serves it locally; Vercel serves it from its CDN.
app = Flask(__name__, static_folder="public", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 500_000  # reject huge pastes


@app.get("/")
def home():
    return render_template("index.html", states=STATES, types=TYPES)


@app.post("/api/check")
def check():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("text"), str):
        return jsonify(error='Send JSON like {"text": "AAA-1234"}.'), 400
    return jsonify(check_list(data["text"]))


@app.errorhandler(413)
def too_large(_):
    return jsonify(error="That list is too large. Paste fewer lines."), 413


if __name__ == "__main__":
    app.run(port=5000)
