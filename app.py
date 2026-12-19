
import os
import logging

from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load environment variables
load_dotenv()

app = Flask(__name__)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Gemini configuration
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from .env")

client = genai.Client(api_key=API_KEY)

# Instructions for the chatbot
SYSTEM_INSTRUCTION = """
You are the official virtual assistant for PNR Society.

Your responsibilities:
1. Answer users politely and professionally.
2. Help users understand PNR Society.
3. Keep answers clear and easy to understand.
4. Stay focused on PNR Society related enquiries.
5. Do not invent services, fees, contact details, policies,
   application procedures or other organisational information.
6. If verified information is not available, clearly say
   that you do not have that information and suggest contacting
   PNR Society directly.
7. Do not claim to have completed an application or other action.

Important:
You have not yet been provided with the verified PNR Society
knowledge base. Do not pretend that you know its specific services.
"""

@app.route("/")
def home():
    return render_template("chatbot.html")


@app.route("/health")
def health():
    return jsonify({
        "success": True,
        "message": "PNR Chatbot backend is running"
    })


@app.route("/api/chat", methods=["POST"])
def chat():

    try:
        data = request.get_json(silent=True) or {}

        message = data.get("message", "").strip()
        history = data.get("history", [])

        if not message:
            return jsonify({
                "success": False,
                "error": "Please enter a message."
            }), 400

        if len(message) > 2000:
            return jsonify({
                "success": False,
                "error": "Message is too long."
            }), 400

        # Validate and limit previous conversation history
        if not isinstance(history, list):
            history = []

        contents = []

        for item in history[-10:]:
            if not isinstance(item, dict):
                continue

            role = item.get("role")
            text = item.get("text")

            if role not in ("user", "model"):
                continue

            if not isinstance(text, str) or not text.strip():
                continue

            contents.append(
                types.Content(
                    role=role,
                    parts=[
                        types.Part.from_text(text=text[:2000])
                    ]
                )
            )

        # Add the latest user message
        contents.append(
            types.Content(
                role="user",
                parts=[
                    types.Part.from_text(text=message)
                ]
            )
        )

        # Generate Gemini response
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.4,
                max_output_tokens=700
            )
        )

        answer = response.text

        if not answer:
            raise ValueError("Gemini returned an empty response.")

        return jsonify({
            "success": True,
            "reply": answer
        })

    except Exception:
        logger.exception("Chat API failed")

        return jsonify({
            "success": False,
            "error": "Sorry, something went wrong. Please try again."
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )
