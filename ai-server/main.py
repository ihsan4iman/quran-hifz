from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from whisper_service import WhisperService
from text_comparator import compare_texts
from quran_data import get_ayah_text
import tempfile
import os

app = FastAPI(title="Quran Hifz AI Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

whisper = WhisperService()


@app.get("/health")
async def health():
    return {"status": "ok", "model_loaded": whisper.is_loaded()}


@app.post("/api/evaluate")
async def evaluate_recitation(
    audio: UploadFile = File(...),
    surah_number: int = Form(...),
    ayah_start: int = Form(...),
    ayah_end: int = Form(...),
):
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp:
        content = await audio.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        transcription = whisper.transcribe(tmp_path)

        expected_text = get_ayah_text(surah_number, ayah_start, ayah_end)

        result = compare_texts(expected_text, transcription.text)

        return {
            "accuracy": result["accuracy"],
            "words": result["words"],
            "audio_duration": transcription.duration,
            "transcribed_text": transcription.text,
        }
    finally:
        os.unlink(tmp_path)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
