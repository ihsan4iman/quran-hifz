"""
Word-level comparison between expected Quran text and transcribed speech.
Uses Needleman-Wunsch alignment for optimal word matching.
"""

import re
import unicodedata


def normalize_arabic(text: str) -> str:
    """Remove diacritics and normalize Arabic text for comparison."""
    # Unicode category Mn = Mark, Nonspacing (includes Arabic diacritics)
    normalized = "".join(
        c for c in unicodedata.normalize("NFD", text)
        if unicodedata.category(c) != "Mn"
    )
    # Normalize alef variants
    normalized = re.sub(r"[إأآا]", "ا", normalized)
    # Normalize taa marbouta
    normalized = normalized.replace("ة", "ه")
    # Remove tatweel
    normalized = normalized.replace("ـ", "")
    return normalized.strip()


def tokenize(text: str) -> list[str]:
    """Split Arabic text into words."""
    words = text.split()
    return [w for w in words if w.strip()]


def word_similarity(w1: str, w2: str) -> float:
    """Calculate similarity between two Arabic words (0-1)."""
    n1 = normalize_arabic(w1)
    n2 = normalize_arabic(w2)

    if n1 == n2:
        return 1.0

    # Levenshtein-based similarity
    max_len = max(len(n1), len(n2))
    if max_len == 0:
        return 1.0

    dist = _levenshtein(n1, n2)
    return 1.0 - (dist / max_len)


def _levenshtein(s1: str, s2: str) -> int:
    if len(s1) < len(s2):
        return _levenshtein(s2, s1)

    if len(s2) == 0:
        return len(s1)

    prev_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        curr_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = prev_row[j + 1] + 1
            deletions = curr_row[j] + 1
            substitutions = prev_row[j] + (c1 != c2)
            curr_row.append(min(insertions, deletions, substitutions))
        prev_row = curr_row

    return prev_row[-1]


def align_words(expected: list[str], got: list[str]) -> list[dict]:
    """
    Needleman-Wunsch alignment of expected vs transcribed words.
    Returns a list of word evaluations.
    """
    MATCH_SCORE = 2
    MISMATCH_SCORE = -1
    GAP_PENALTY = -2
    SIMILARITY_THRESHOLD = 0.6

    n = len(expected)
    m = len(got)

    # Score matrix
    score = [[0] * (m + 1) for _ in range(n + 1)]
    trace = [[0] * (m + 1) for _ in range(n + 1)]  # 0=diag, 1=up, 2=left

    for i in range(1, n + 1):
        score[i][0] = i * GAP_PENALTY
        trace[i][0] = 1
    for j in range(1, m + 1):
        score[0][j] = j * GAP_PENALTY
        trace[0][j] = 2

    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sim = word_similarity(expected[i - 1], got[j - 1])
            if sim >= SIMILARITY_THRESHOLD:
                s = MATCH_SCORE if sim >= 0.9 else MATCH_SCORE * sim
            else:
                s = MISMATCH_SCORE

            diag = score[i - 1][j - 1] + s
            up = score[i - 1][j] + GAP_PENALTY
            left = score[i][j - 1] + GAP_PENALTY

            best = max(diag, up, left)
            score[i][j] = best

            if best == diag:
                trace[i][j] = 0
            elif best == up:
                trace[i][j] = 1
            else:
                trace[i][j] = 2

    # Traceback
    alignment = []
    i, j = n, m
    while i > 0 or j > 0:
        if i > 0 and j > 0 and trace[i][j] == 0:
            sim = word_similarity(expected[i - 1], got[j - 1])
            status = "correct" if sim >= 0.8 else "wrong"
            alignment.append({
                "expected": expected[i - 1],
                "got": got[j - 1],
                "status": status,
                "similarity": round(sim, 3),
            })
            i -= 1
            j -= 1
        elif i > 0 and trace[i][j] == 1:
            alignment.append({
                "expected": expected[i - 1],
                "got": None,
                "status": "missing",
            })
            i -= 1
        else:
            alignment.append({
                "expected": None,
                "got": got[j - 1],
                "status": "extra",
            })
            j -= 1

    alignment.reverse()
    return alignment


def compare_texts(expected_text: str, transcribed_text: str) -> dict:
    """Compare expected Quran text with transcribed speech."""
    expected_words = tokenize(expected_text)
    got_words = tokenize(transcribed_text)

    words = align_words(expected_words, got_words)

    correct = sum(1 for w in words if w["status"] == "correct")
    total = len(expected_words)
    accuracy = correct / total if total > 0 else 0.0

    return {
        "accuracy": round(accuracy, 4),
        "words": words,
    }
