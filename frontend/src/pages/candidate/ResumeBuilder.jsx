import { useState } from "react";
import { Link } from "react-router-dom";
import "./ResumeBuilder.css";

const templates = [
  { id: 1, name: "Professional", type: "Corporate", color: "#79563D" },
  { id: 2, name: "Modern", type: "Modern", color: "#355C7D" },
  { id: 3, name: "Minimal", type: "Simple", color: "#555555" },
  { id: 4, name: "Classic", type: "Traditional", color: "#263746" },
  { id: 5, name: "Creative", type: "Creative", color: "#8C5A8E" },
  { id: 6, name: "Technical", type: "IT & Software", color: "#287271" },
  { id: 7, name: "Graduate", type: "Fresher", color: "#9A713D" },
  { id: 8, name: "Elegant", type: "Premium", color: "#594A42" },
  { id: 9, name: "Executive", type: "Leadership", color: "#34495E" },
  { id: 10, name: "Compact", type: "One Page", color: "#526B55" },
];

const initial = {
  name: "Your Name",
  role: "Computer Science Student",
  email: "your.email@example.com",
  phone: "+91 98765 43210",
  location: "Andhra Pradesh, India",
  summary: "Motivated computer science student interested in software development, problem solving and emerging technologies. Eager to apply technical knowledge through practical projects and professional opportunities.",
  education: "B.Tech - Computer Science and Engineering",
  college: "Your College Name",
  graduation: "2027",
  skills: "Python, Java, HTML, CSS, JavaScript, SQL, Git",
  project: "CareerConnect AI",
  projectDescription: "Developing an AI-powered career platform that helps students discover jobs and internships, improve resumes and prepare for interviews.",
  experience: "Fresher",
  certifications: "Python Programming - Add your certification",
};

function ResumeBuilder() {
  const [data, setData] = useState(initial);
  const [selected, setSelected] = useState(1);
  const [message, setMessage] = useState("");

  const update = (field, value) => {
    setData((old) => ({ ...old, [field]: value }));
    setMessage("");
  };

  const downloadResume = () => {
    window.print();
  };

  const selectedTemplate = templates.find((item) => item.id === selected);

  return (
    <div className="resume-builder-page">
      <div className="resume-builder-heading">
        <div>
          <span className="dashboard-eyebrow">AI CAREER TOOLS</span>
          <h1>AI Resume Builder</h1>
          <p>Create a professional resume that highlights your skills, education and projects.</p>
        </div>
        <Link to="/candidate/dashboard" className="resume-back-link">← Dashboard</Link>
      </div>

      <div className="resume-builder-toolbar">
        <div>
          <strong>Resume workspace</strong>
          <span>Changes appear in the preview as you type.</span>
        </div>
        <button className="dashboard-primary-button" onClick={downloadResume}>
          Print / Save as PDF
        </button>
      </div>

      <div className="resume-builder-grid">
        <section className="resume-editor">
          <div className="resume-editor-section">
            <h2>01. Choose a template</h2>
            <p>Select a design for your resume.</p>
            <div className="resume-template-grid">
              {templates.map((template) => (
                <button
                  key={template.id}
                  className={`resume-template-card ${selected === template.id ? "selected" : ""}`}
                  onClick={() => setSelected(template.id)}
                >
                  <div className="resume-template-mini" style={{ "--template-color": template.color }}>
                    <div className="mini-line mini-title"></div>
                    <div className="mini-line"></div>
                    <div className="mini-heading"></div>
                    <div className="mini-line"></div>
                    <div className="mini-line short"></div>
                    <div className="mini-heading"></div>
                    <div className="mini-line"></div>
                    <div className="mini-line short"></div>
                  </div>
                  <strong>{template.name}</strong>
                  <small>{template.type}</small>
                  {selected === template.id && <span className="template-selected">Selected</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="resume-editor-section">
            <h2>02. Personal information</h2>
            <p>Enter your accurate contact information.</p>
            <div className="resume-input-grid">
              <label>Full name<input value={data.name} onChange={(e) => update("name", e.target.value)} /></label>
              <label>Professional title<input value={data.role} onChange={(e) => update("role", e.target.value)} /></label>
              <label>Email<input type="email" value={data.email} onChange={(e) => update("email", e.target.value)} /></label>
              <label>Phone<input value={data.phone} onChange={(e) => update("phone", e.target.value)} /></label>
              <label className="resume-full-field">Location<input value={data.location} onChange={(e) => update("location", e.target.value)} /></label>
            </div>
          </div>

          <div className="resume-editor-section">
            <h2>03. Professional summary</h2>
            <p>Write a short, truthful introduction about yourself.</p>
            <label className="resume-full-field">Summary<textarea rows="5" value={data.summary} onChange={(e) => update("summary", e.target.value)} /></label>
          </div>

          <div className="resume-editor-section">
            <h2>04. Education</h2>
            <div className="resume-input-grid">
              <label>Degree<input value={data.education} onChange={(e) => update("education", e.target.value)} /></label>
              <label>College / University<input value={data.college} onChange={(e) => update("college", e.target.value)} /></label>
              <label>Graduation year<input value={data.graduation} onChange={(e) => update("graduation", e.target.value)} /></label>
            </div>
          </div>

          <div className="resume-editor-section">
            <h2>05. Technical skills</h2>
            <p>List skills you can confidently demonstrate.</p>
            <label className="resume-full-field">Skills (separate with commas)<textarea rows="3" value={data.skills} onChange={(e) => update("skills", e.target.value)} /></label>
          </div>

          <div className="resume-editor-section">
            <h2>06. Projects</h2>
            <div className="resume-input-grid">
              <label className="resume-full-field">Project name<input value={data.project} onChange={(e) => update("project", e.target.value)} /></label>
              <label className="resume-full-field">Project description<textarea rows="4" value={data.projectDescription} onChange={(e) => update("projectDescription", e.target.value)} /></label>
            </div>
          </div>

          <div className="resume-editor-section">
            <h2>07. Experience and certifications</h2>
            <div className="resume-input-grid">
              <label>Experience<input value={data.experience} onChange={(e) => update("experience", e.target.value)} /></label>
              <label>Certifications<input value={data.certifications} onChange={(e) => update("certifications", e.target.value)} /></label>
            </div>
          </div>

          {message && <p className="resume-message">{message}</p>}
          <p className="resume-disclaimer">Sample content is provided to demonstrate the builder. Replace it with your own accurate information before applying.</p>
        </section>

        <section className="resume-preview-area">
          <div className="resume-preview-heading">
            <div>
              <h2>Live Preview</h2>
              <p>{selectedTemplate.name} template</p>
            </div>
            <span>PREVIEW</span>
          </div>

          <article className="resume-paper" style={{ "--template-color": selectedTemplate.color }}>
            <header className="resume-paper-header">
              <h1>{data.name || "Your Name"}</h1>
              <h3>{data.role}</h3>
              <p>{[data.email, data.phone, data.location].filter(Boolean).join("  |  ")}</p>
            </header>

            <section className="resume-paper-section">
              <h2>PROFESSIONAL SUMMARY</h2>
              <p>{data.summary}</p>
            </section>

            <section className="resume-paper-section">
              <h2>EDUCATION</h2>
              <h3>{data.education}</h3>
              <p>{data.college}</p>
              <p>Graduation: {data.graduation}</p>
            </section>

            <section className="resume-paper-section">
              <h2>TECHNICAL SKILLS</h2>
              <div className="resume-preview-skills">
                {data.skills.split(",").map((skill, index) =>
                  skill.trim() ? <span key={index}>{skill.trim()}</span> : null
                )}
              </div>
            </section>

            <section className="resume-paper-section">
              <h2>PROJECTS</h2>
              <h3>{data.project}</h3>
              <p>{data.projectDescription}</p>
            </section>

            <section className="resume-paper-section">
              <h2>EXPERIENCE</h2>
              <p>{data.experience}</p>
            </section>

            <section className="resume-paper-section">
              <h2>CERTIFICATIONS</h2>
              <p>{data.certifications}</p>
            </section>
          </article>
          <p className="resume-preview-note">Review spelling, dates and contact details before exporting your resume.</p>
        </section>
      </div>
    </div>
  );
}

export default ResumeBuilder;
