import re


def calculate_reading_time(text: str, words_per_minute: int = 200) -> int:
    """Calculate estimated reading time in minutes from Markdown text."""
    if not text:
        return 1
    # Strip basic markdown punctuation and count words
    words = re.findall(r"\w+", text)
    count = len(words)
    minutes = max(1, round(count / words_per_minute))
    return minutes
