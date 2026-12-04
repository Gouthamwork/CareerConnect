
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def match_jobs(candidate_skills, jobs):
    if not candidate_skills or not jobs:
        return []

    candidate_text = " ".join(candidate_skills).lower()

    job_texts = [
        f"{job.title} {job.description} {job.skills or ''}".lower()
        for job in jobs
    ]

    vectorizer = TfidfVectorizer(stop_words="english")

    try:
        vectors = vectorizer.fit_transform(
            [candidate_text] + job_texts
        )
    except ValueError:
        return []

    similarities = cosine_similarity(
        vectors[0:1], vectors[1:]
    )[0]

    results = []

    for job, score in zip(jobs, similarities):
        job_skills = {
            s.strip().lower()
            for s in (job.skills or "").split(",")
            if s.strip()
        }

        candidate_set = {
            s.strip().lower()
            for s in candidate_skills
            if s.strip()
        }

        results.append({
            "job_id": job.id,
            "job_title": job.title,
            "job_type": job.job_type,
            "match_percentage": round(float(score) * 100, 2),
            "matched_skills": sorted(candidate_set & job_skills),
            "missing_skills": sorted(job_skills - candidate_set)
        })

    return sorted(
        results,
        key=lambda item: item["match_percentage"],
        reverse=True
    )
