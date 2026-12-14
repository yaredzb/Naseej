from collections import defaultdict
from time import monotonic

from fastapi import HTTPException

attempts = defaultdict(list)


def check(key):
    now = monotonic()
    attempts[key] = [t for t in attempts[key] if now - t < 600]
    if len(attempts[key]) >= 5:
        raise HTTPException(429, "Try again in ten minutes")
    attempts[key].append(now)
