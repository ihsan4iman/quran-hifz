"""
Fetch and cache Quran text from API for comparison with transcriptions.
"""

import httpx
from functools import lru_cache

API_BASE = "https://api.alquran.cloud/v1"


@lru_cache(maxsize=114)
def _fetch_surah(surah_number: int) -> list[str]:
    """Fetch all ayahs of a surah as a list of text strings."""
    resp = httpx.get(
        f"{API_BASE}/surah/{surah_number}/quran-uthmani",
        timeout=30,
    )
    resp.raise_for_status()
    data = resp.json()
    return [ayah["text"] for ayah in data["data"]["ayahs"]]


def get_ayah_text(surah_number: int, ayah_start: int, ayah_end: int) -> str:
    """Get concatenated text of ayahs in the given range."""
    ayahs = _fetch_surah(surah_number)
    selected = ayahs[ayah_start - 1 : ayah_end]
    return " ".join(selected)
