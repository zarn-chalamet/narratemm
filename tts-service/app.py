import sys
import os
import asyncio
import tempfile
import logging
import re
import traceback
from flask import Flask, request, Response, jsonify
from flask_cors import CORS
import edge_tts

# Fix for Windows asyncio event loop closed error
if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

ENGLISH_VOICES = {
    "ALLOY": "en-US-AriaNeural",
    "ECHO": "en-US-GuyNeural",
    "FABLE": "en-GB-SoniaNeural",
    "ONYX": "en-US-ChristopherNeural",
    "NOVA": "en-US-JennyNeural",
    "SHIMMER": "en-US-AnaNeural",
}

MYANMAR_VOICES = {
    "ALLOY": "my-MM-NilarNeural",
    "ECHO": "my-MM-ThihaNeural",
    "FABLE": "my-MM-NilarNeural",
    "ONYX": "my-MM-ThihaNeural",
    "NOVA": "my-MM-NilarNeural",
    "SHIMMER": "my-MM-NilarNeural",
}

DEFAULT_ENGLISH = "en-US-AriaNeural"
DEFAULT_MYANMAR = "my-MM-NilarNeural"


def clean_tts_text(text: str) -> str:
    """Strip markdown, asterisks, brackets, and emojis that break TTS engines."""
    if not text:
        return ""
    # Remove markdown bold/italic/headers
    t = re.sub(r"[\*#_~`]", "", text)
    # Remove bracketed directions like [Music] or (Laughs)
    t = re.sub(r"\[.*?\]|\(.*?\)", "", t)
    # Normalize multiple newlines and spaces
    t = re.sub(r"\s+", " ", t).strip()
    return t


def speed_to_rate(speed: float) -> str:
    percent = int((speed - 1.0) * 100)
    return f"+{percent}%" if percent >= 0 else f"{percent}%"


def pick_voice(voice_name: str, language: str) -> str:
    v = (voice_name or "ECHO").upper()
    lang = (language or "myanmar").lower()
    if lang in ["myanmar", "burmese"]:
        return MYANMAR_VOICES.get(v, DEFAULT_MYANMAR)
    return ENGLISH_VOICES.get(v, DEFAULT_ENGLISH)


async def synthesize_chunk(text: str, voice: str, rate: str, max_retries: int = 3) -> bytes:
    """Synthesize text to MP3 bytes with automatic retries."""
    cleaned = clean_tts_text(text)
    if not cleaned:
        return b""

    for attempt in range(1, max_retries + 1):
        tmp_path = None
        try:
            with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
                tmp_path = f.name

            communicate = edge_tts.Communicate(cleaned, voice, rate=rate)
            await communicate.save(tmp_path)

            if os.path.exists(tmp_path) and os.path.getsize(tmp_path) > 200:
                with open(tmp_path, "rb") as audio_file:
                    return audio_file.read()
            else:
                logger.warning(f"[Attempt {attempt}/{max_retries}] Empty audio generated for chunk (len={len(cleaned)})")
        except Exception as e:
            logger.warning(f"[Attempt {attempt}/{max_retries}] TTS synthesis error: {e}")
        finally:
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except Exception:
                    pass

        await asyncio.sleep(0.5 * attempt)

    raise RuntimeError(f"Failed to synthesize audio after {max_retries} attempts.")


def split_long_text(text: str, max_len: int = 2000) -> list[str]:
    """Split text along sentence boundaries into manageable chunks."""
    sentences = re.split(r"(?<=[။.!?\n])\s*", text)
    chunks, cur = [], ""
    for s in sentences:
        s_clean = s.strip()
        if not s_clean:
            continue
        if len(cur) + len(s_clean) + 1 <= max_len:
            cur += (" " if cur else "") + s_clean
        else:
            if cur:
                chunks.append(cur)
            if len(s_clean) > max_len:
                for i in range(0, len(s_clean), max_len):
                    chunks.append(s_clean[i:i + max_len])
                cur = ""
            else:
                cur = s_clean
    if cur:
        chunks.append(cur)
    return chunks


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "edge-tts", "port": 5005})


@app.route("/voices", methods=["GET"])
def get_voices():
    return jsonify({
        "english": list(ENGLISH_VOICES.keys()),
        "myanmar": list(MYANMAR_VOICES.keys())
    })


@app.route("/tts", methods=["POST"])
def generate_tts():
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({"error": "JSON body required"}), 400

        text = data.get("text", "").strip()
        if not text:
            return jsonify({"error": "text is required"}), 400

        voice_name = data.get("voiceName", "ECHO")
        speed = float(data.get("speed", 1.0))
        language = data.get("language", "myanmar")

        voice = pick_voice(voice_name, language)
        rate = speed_to_rate(speed)

        logger.info(f"[/tts] Synthesizing {len(text)} chars | voice={voice} rate={rate}")
        audio_bytes = asyncio.run(synthesize_chunk(text, voice, rate))

        if not audio_bytes:
            return jsonify({"error": "Generated audio is empty"}), 500

        return Response(
            audio_bytes,
            status=200,
            mimetype="audio/mpeg",
            headers={"Content-Disposition": "attachment; filename=voice.mp3"}
        )
    except Exception as e:
        logger.error(f"TTS error: {e}\n{traceback.format_exc()}")
        return jsonify({"error": str(e), "traceback": traceback.format_exc()}), 500


@app.route("/tts-batch", methods=["POST"])
def generate_batch():
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({"error": "JSON body required"}), 400

        segments = data.get("segments")
        if not segments and data.get("text"):
            segments = split_long_text(data.get("text", ""), 2000)

        if not segments:
            return jsonify({"error": "segments[] or text is required"}), 400

        voice_name = data.get("voiceName", "ECHO")
        speed = float(data.get("speed", 1.0))
        language = data.get("language", "myanmar")

        voice = pick_voice(voice_name, language)
        rate = speed_to_rate(speed)

        logger.info(f"[/tts-batch] Processing {len(segments)} segments | voice={voice} rate={rate}")

        async def run_batch():
            results = []
            for idx, seg in enumerate(segments):
                if not seg.strip():
                    continue
                logger.info(f"  -> Synthesizing segment {idx + 1}/{len(segments)} ({len(seg)} chars)")
                chunk_bytes = await synthesize_chunk(seg, voice, rate)
                if chunk_bytes:
                    results.append(chunk_bytes)
                # Brief pause to avoid connection limits
                await asyncio.sleep(0.1)
            return results

        results = asyncio.run(run_batch())
        merged = b"".join(results)

        if not merged:
            return jsonify({"error": "All batch segments failed or returned empty audio"}), 500

        logger.info(f"[/tts-batch] Completed successfully | {len(merged)} bytes generated")
        return Response(
            merged,
            status=200,
            mimetype="audio/mpeg",
            headers={"Content-Disposition": "attachment; filename=voice_long.mp3"}
        )
    except Exception as e:
        logger.error(f"BATCH error: {e}\n{traceback.format_exc()}")
        return jsonify({"error": str(e), "traceback": traceback.format_exc()}), 500


if __name__ == "__main__":
    print("Edge TTS Microservice running on http://localhost:5005")
    app.run(host="0.0.0.0", port=5005, debug=False, threaded=True)