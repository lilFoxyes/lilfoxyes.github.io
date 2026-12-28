# -*- coding: utf-8 -*-
"""Builds the public copy of the resume (PDF only), from the same content as the original, without the phone number.

    python scripts/public_resume.py FOLDER_WITH_BUILD_CV
"""
import os
import re
import sys

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public")
sys.path.insert(0, sys.argv[1])
import build_cv  # noqa: E402

build_cv.OUT_DIR = OUT
for lang in ("pt", "en"):
    content = __import__(f"cv_content_{lang}")
    content.CONTACT, removed = re.subn(r"\(\d{2}\)\s*\d{4,5}-\d{4}\s*\|\s*", "", content.CONTACT)
    if removed != 1:
        sys.exit("phone number not found where expected, nothing written")
    build_cv.build(lang)
    os.remove(os.path.join(OUT, content.OUT_NAME + ".docx"))
