
import re
import fitz


TECHNICAL_SKILLS = [
    "python", "java", "c", "c++", "javascript",
    "react", "html", "css", "sql", "mysql",
    "postgresql", "mongodb", "fastapi", "django",
    "flask", "machine learning", "deep learning",
    "artificial intelligence", "data analysis",
    "pandas", "numpy", "scikit-learn",
    "tensorflow", "pytorch", "git", "github",
    "aws", "azure", "docker", "power bi",
    "excel", "node.js"
]

SOFT_SKILLS = [
    "communication", "teamwork", "leadership",
    "problem solving", "critical thinking",
    "time management", "adaptability",
    "creativity", "collaboration"
]


def extract_text_from_pdf(file_path):
    text = ""

    with fitz.open(file_path) as document:
        for page in document:
            text += page.get_text()

    return text


def analyze_resume(file_path):
    text = extract_text_from_pdf(file_path)
    normalized_text = text.lower()

    technical_found = [
        skill for skill in TECHNICAL_SKILLS
        if re.search(
            r"(?<![a-z0-9+#.])" + re.escape(skill) + r"(?![a-z0-9+#.])",
            normalized_text
        )
    ]

    soft_found = [
        skill for skill in SOFT_SKILLS
        if skill in normalized_text
    ]

    word_count = len(text.split())

    suggestions = []

    if word_count < 100:
        suggestions.append(
            "Your resume contains little text. Add more relevant details."
        )

    if not technical_found:
        suggestions.append(
            "Add relevant technical skills if you have them."
        )

    if not soft_found:
        suggestions.append(
            "Consider including examples of your teamwork and communication."
        )

    if "project" not in normalized_text:
        suggestions.append(
            "Include academic or personal projects."
        )

    if "education" not in normalized_text:
        suggestions.append(
            "Add a clearly labelled Education section."
        )

    return {
        "word_count": word_count,
        "technical_skills_found": technical_found,
        "soft_skills_found": soft_found,
        "suggestions": suggestions,
        "extracted_text": text
    }
