from dataclasses import dataclass
from faster_whisper import WhisperModel


@dataclass
class TranscriptionResult:
    text: str
    duration: float
    words: list[dict]


class WhisperService:
    def __init__(self, model_size: str = "large-v3", device: str = "cuda", compute_type: str = "float16"):
        """
        Initialize Whisper model.
        For RTX 5070 with 12GB VRAM, large-v3 with float16 fits well.
        Falls back to CPU if CUDA is unavailable.
        """
        self._model = None
        self._model_size = model_size
        self._device = device
        self._compute_type = compute_type

    def _load_model(self):
        if self._model is None:
            try:
                self._model = WhisperModel(
                    self._model_size,
                    device=self._device,
                    compute_type=self._compute_type,
                )
            except Exception:
                print("CUDA unavailable, falling back to CPU with int8")
                self._model = WhisperModel(
                    self._model_size,
                    device="cpu",
                    compute_type="int8",
                )

    def is_loaded(self) -> bool:
        return self._model is not None

    def transcribe(self, audio_path: str) -> TranscriptionResult:
        self._load_model()

        segments, info = self._model.transcribe(
            audio_path,
            language="ar",
            task="transcribe",
            beam_size=5,
            word_timestamps=True,
            vad_filter=True,
            vad_parameters=dict(
                min_silence_duration_ms=300,
            ),
        )

        all_words = []
        full_text_parts = []

        for segment in segments:
            full_text_parts.append(segment.text.strip())
            if segment.words:
                for w in segment.words:
                    all_words.append({
                        "word": w.word.strip(),
                        "start": w.start,
                        "end": w.end,
                        "probability": w.probability,
                    })

        full_text = " ".join(full_text_parts)

        return TranscriptionResult(
            text=full_text,
            duration=info.duration,
            words=all_words,
        )
