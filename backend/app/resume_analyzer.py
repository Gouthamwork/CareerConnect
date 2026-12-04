
import re
from pypdf import PdfReader


TECHNICAL_SKILLS = [
    "python", "java", "javascript", "c", "c++",
    "html", "css", "react", "node.js",
    "fastapi", "django", "flask",
    "sql", "mysql", "postgresql", "mongodb",
    "machine learning", "deep learning",
    "tensorflow", "pytorch", "scikit-learn",
    "git", "github", "docker", "aws",
    "data structures", "algorithms"
]

SOFT_SKILLS = [
    "communication", "leadership", "teamwork",
    "problem solving", "time management",
    "adaptability", "creativity",
    "critical thinking", "collaboration"
]


def analyze_resume(file_path):
    reader = PdfReader(file_path)

    extracted_text = ""

    for page in reader.pages:
        extracted_text += page.extract_text() or ""

    text_lower = extracted_text.lower()

    words = re.findall(r"\b\w+\b", extracted_text)

    technical_skills_found = [
        skill for skill in TECHNICAL_SKILLS
        if skill in text_lower
    ]

    soft_skills_found = [
        skill for skill in SOFT_SKILLS
        if skill in text_lower
    ]

    suggestions = []

    if len(technical_skills_found) < 5:
        suggestions.append(
            "Consider adding more relevant technical skills."
        )

    if not soft_skills_found:
        suggestions.append(
            "Consider highlighting your communication and teamwork skills."
        )

    if len(words) < 100:
        suggestions.append(
            "Your resume appears short. Consider adding more details."
        )

    return {
        "word_count": len(words),
        "technical_skills_found": technical_skills_found,
        "soft_skills_found": soft_skills_found,
        "suggestions": suggestions,
        "extracted_text": extracted_text
    }
