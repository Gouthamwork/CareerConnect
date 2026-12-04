
import re
import fitz

TECHNICAL_SKILLS = [
    "python", "java", "c", "c++", "javascript",
    "react", "html", "css", "sql", "mysql",
    "mongodb", "fastapi", "django", "machine learning",
    "deep learning", "artificial intelligence",
    "data analysis", "pandas", "numpy", "scikit-learn",
    "tensorflow", "pytorch", "git", "github", "aws",
    "docker", "excel", "node.js"
]

SOFT_SKILLS = [
    "communication", "teamwork", "leadership",
    "problem solving", "critical thinking",
    "time management", "adaptability"
]


def analyze_resume(file_path):
    with fitz.open(file_path) as document:
        text = "\n".join(page.get_text() for page in document)

    normalized = text.lower()

    technical = [
        skill for skill in TECHNICAL_SKILLS
        if re.search(
            r"(?<![a-z0-9+#.])" + re.escape(skill) + r"(?![a-z0-9+#.])",
            normalized
        )
    ]

    soft = [
        skill for skill in SOFT_SKILLS
        if skill in normalized
    ]

    suggestions = []

    if len(text.split()) < 100:
        suggestions.append("Add more relevant details to your resume.")

    if not technical:
        suggestions.append("Add relevant technical skills you genuinely possess.")

    if not soft:
        suggestions.append("Include examples of teamwork and communication.")

    if "project" not in normalized:
        suggestions.append("Add academic or personal projects.")

    if "education" not in normalized:
        suggestions.append("Add an Education section.")

    return {
        "word_count": len(text.split()),
        "technical_skills_found": technical,
        "soft_skills_found": soft,
        "suggestions": suggestions,
        "extracted_text": text
    }
