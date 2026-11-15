"""List sentences used on more than one industry landing page (gate line M14).

Run: python3 scripts/shared-sentences.py
Pain, why, steps and lead text must be trade-specific; product facts in FAQ/price may repeat.
"""
import itertools
import pathlib
import re

PAGES = {"salons": "src/app/page.tsx", "groomers": "src/app/groomers/page.tsx"}


def sentences(path: str) -> set[str]:
    text = pathlib.Path(path).read_text()
    text = text[text.index("const COPY"):]
    out = set()
    for lit in re.findall(r'"((?:[^"\\]|\\.)*)"', text):
        for s in re.split(r"(?<=[.?!])\s+", lit):
            if len(s) > 25:
                out.add(s.strip())
    return out


found = {name: sentences(p) for name, p in PAGES.items()}
for (a, sa), (b, sb) in itertools.combinations(found.items(), 2):
    for s in sorted(sa & sb):
        print(f"{a} + {b}: {s}")
