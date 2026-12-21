"""Print candidate subject starts in downloaded DGE combined PDFs.

Requires pypdf. Run: python scripts/inspect-paper-pdfs.py tmp/papers/*.pdf
"""
from pathlib import Path
import re
import sys
from pypdf import PdfReader

subjects = ['ENGLISH', 'MATHEMATICS', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY', 'BOTANY', 'ZOOLOGY', 'SCIENCE', 'SOCIAL SCIENCE', 'COMMERCE', 'ECONOMICS', 'ACCOUNTANCY', 'COMPUTER SCIENCE']

for name in sys.argv[1:]:
    path = Path(name)
    reader = PdfReader(path)
    print(f"\n{path.name}: {len(reader.pages)} pages")
    previous = None
    found = {subject: [] for subject in subjects}
    for number, page in enumerate(reader.pages, 1):
        text = page.extract_text() or ""
        opening = re.sub(r"\s+", " ", text[:350]).upper()
        for subject in subjects:
            if subject in opening:
                found[subject].append(number)
        code = re.search(r"\b(\d{4})\b", text[:120])
        code = code.group(1) if code else None
        if code and code != previous:
            summary = re.sub(r"\s+", " ", text[:240]).strip()
            print(f"{number:3} {code} {summary[:150]}")
        if code:
            previous = code
    for subject, pages in found.items():
        if pages:
            print(f"  {subject}: {pages[:12]}")
