"""Find Tamil/English subject starts in a DGE combined paper PDF.

Requires pypdf. Run: python scripts/find-combined-subjects.py path/to/file.pdf
Verify reported pages visually before adding them to the catalog.
"""
from pathlib import Path
import re
import sys
from pypdf import PdfReader

subjects = [
    "Mathematics", "Physics", "Chemistry", "Biology", "Botany", "Zoology",
    "Economics", "Commerce", "Accountancy", "Computer Science",
    "Science", "Social Science",
]

for filename in sys.argv[1:]:
    reader = PdfReader(filename)
    found = {}
    print(f"{Path(filename).name}: {len(reader.pages)} pages", flush=True)
    for page_number, page in enumerate(reader.pages, 1):
        text = re.sub(r"\s+", " ", (page.extract_text() or "")[:600])
        heading = text.upper()
        if "ENGLISH" not in found and "LANGUAGE" in heading[:120] and "PART II" in heading[:120] and "ENGLISH" in heading[:120]:
            found["English"] = page_number
            print(f"English: {page_number}", flush=True)
        if "TAMIL" not in found and "LANGUAGE" in heading[:120] and "PART I" in heading[:120] and "TAMIL" in heading[:120]:
            found["Tamil"] = page_number
            print(f"Tamil: {page_number}", flush=True)
        if "TAMIL & ENGLISH VERSION" not in heading[:350]:
            continue
        for subject in subjects:
            if subject in found:
                continue
            if re.search(rf"\b{re.escape(subject.upper())}\b", heading[:300]):
                found[subject] = page_number
                print(f"{subject}: {page_number}", flush=True)
