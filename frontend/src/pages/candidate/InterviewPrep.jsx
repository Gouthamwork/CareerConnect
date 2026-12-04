import { useState } from "react";
import { Link } from "react-router-dom";
import "./InterviewPrep.css";

const questionSets = {
  "Python": [
    { q: "What is Python?", a: "Python is a high-level, interpreted, general-purpose programming language known for readable syntax.", tip: "Mention its readability, interpreted nature and common uses." },
    { q: "What is the difference between a list and a tuple?", a: "A list is mutable, meaning it can be changed. A tuple is immutable after creation.", tip: "Give one example of each and explain when you would use them." },
    { q: "What is a dictionary in Python?", a: "A dictionary stores data as key-value pairs. Keys must be unique and hashable.", tip: "Explain how you access a value using its key." },
    { q: "What is the difference between == and is?", a: "== compares values, while is checks whether two references point to the same object.", tip: "Use a small example to demonstrate the difference." },
  ],
  "Java": [
    { q: "What is Java?", a: "Java is a high-level, class-based programming language designed to be portable through the Java Virtual Machine.", tip: "Explain the role of the JVM." },
    { q: "What is the difference between JDK, JRE and JVM?", a: "JVM runs Java bytecode, JRE provides the runtime environment, and JDK includes development tools along with the runtime.", tip: "Explain them as a nested relationship." },
    { q: "What is inheritance?", a: "Inheritance allows one class to acquire properties and methods from another class.", tip: "Mention code reuse and an example." },
  ],
  "DBMS": [
    { q: "What is DBMS?", a: "A Database Management System is software used to store, organize, retrieve and manage data.", tip: "Give examples such as MySQL or PostgreSQL." },
    { q: "What is a primary key?", a: "A primary key uniquely identifies each record in a database table and cannot contain NULL values.", tip: "Explain uniqueness with a student ID example." },
    { q: "What is normalization?", a: "Normalization organizes database tables to reduce redundancy and improve data integrity.", tip: "Mention that normalization uses normal forms." },
  ],
  "HR": [
    { q: "Tell me about yourself.", a: "I am a B.Tech Computer Science student. I am building my programming and problem-solving skills through practical projects. I am eager to learn, contribute to a team and gain professional experience.", tip: "Use your real education, skills, projects and career goal. Keep it under 90 seconds." },
    { q: "Why should we hire you as a fresher?", a: "As a fresher, I bring a willingness to learn, a strong foundation in my subject and enthusiasm for solving problems. I am ready to work hard, accept feedback and improve.", tip: "Support your answer with one genuine project or learning example." },
    { q: "What are your strengths?", a: "Choose two or three genuine strengths, such as consistency, curiosity or problem-solving, and explain them with examples.", tip: "Avoid listing strengths without evidence." },
    { q: "Where do you see yourself in five years?", a: "I hope to become a capable professional with strong technical skills, meaningful project experience and the ability to take greater responsibility.", tip: "Connect your answer to learning and contribution." },
  ],
};

function InterviewPrep() {
  const [category, setCategory] = useState("Python");
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [notes, setNotes] = useState({});
  const [completed, setCompleted] = useState([]);
  const [mode, setMode] = useState("Practice");

  const questions = questionSets[category];
  const current = questions[index];
  const key = `${category}-${index}`;

  const changeCategory = (value) => {
    setCategory(value);
    setIndex(0);
    setShowAnswer(false);
  };

  const nextQuestion = () => {
    setIndex((old) => (old + 1) % questions.length);
    setShowAnswer(false);
  };

  const markCompleted = () => {
    setCompleted((old) => old.includes(key) ? old : [...old, key]);
  };

  return (
    <div className="interview-page">
      <div className="interview-heading">
        <div>
          <span className="dashboard-eyebrow">AI CAREER TOOLS</span>
          <h1>Interview Preparation</h1>
          <p>Practice common fresher interview questions and build confidence.</p>
        </div>
        <Link to="/candidate/dashboard" className="interview-back">← Dashboard</Link>
      </div>

      <div className="interview-stats">
        <div><span>Question categories</span><strong>{Object.keys(questionSets).length}</strong></div>
        <div><span>Available questions</span><strong>{Object.values(questionSets).flat().length}</strong></div>
        <div><span>Marked completed</span><strong>{completed.length}</strong></div>
      </div>

      <section className="interview-panel">
        <div className="interview-panel-heading">
          <div>
            <h2>Practice questions</h2>
            <p>Choose a topic and practise one question at a time.</p>
          </div>
          <div className="interview-mode">
            <button className={mode === "Practice" ? "active" : ""} onClick={() => setMode("Practice")}>Practice</button>
            <button className={mode === "Mock" ? "active" : ""} onClick={() => setMode("Mock")}>Mock mode</button>
          </div>
        </div>

        <div className="interview-categories">
          {Object.keys(questionSets).map((item) => (
            <button key={item} className={category === item ? "active" : ""} onClick={() => changeCategory(item)}>{item}</button>
          ))}
        </div>

        <div className="interview-question-card">
          <div className="interview-question-meta">
            <span>{category} INTERVIEW</span>
            <span>Question {index + 1} of {questions.length}</span>
          </div>
          <div className="interview-question-progress">
            <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
          </div>
          <h2>{current.q}</h2>

          {mode === "Practice" && showAnswer && (
            <div className="interview-answer">
              <strong>Suggested answer</strong>
              <p>{current.a}</p>
              <strong>Interview tip</strong>
              <p>{current.tip}</p>
            </div>
          )}

          {mode === "Mock" && (
            <div className="interview-mock-note">
              <strong>Your turn:</strong> Answer aloud or write your answer in the box below before revealing the suggested answer.
            </div>
          )}

          <textarea
            className="interview-answer-input"
            rows="5"
            placeholder="Write your answer here. Try answering without looking at the suggested answer..."
            value={notes[key] || ""}
            onChange={(e) => setNotes((old) => ({ ...old, [key]: e.target.value }))}
          />

          <div className="interview-actions">
            <button className="interview-secondary" onClick={() => setShowAnswer((old) => !old)}>
              {showAnswer ? "Hide answer" : "Show suggested answer"}
            </button>
            <button className="interview-secondary" onClick={markCompleted}>
              {completed.includes(key) ? "✓ Completed" : "Mark completed"}
            </button>
            <button className="interview-primary" onClick={nextQuestion}>Next question →</button>
          </div>
        </div>
      </section>

      <section className="interview-panel interview-guidance">
        <h2>How to prepare effectively</h2>
        <div className="interview-guidance-grid">
          <div><span>01</span><h3>Understand</h3><p>Learn the concept instead of memorizing definitions.</p></div>
          <div><span>02</span><h3>Practise</h3><p>Explain your answer aloud in simple language.</p></div>
          <div><span>03</span><h3>Give examples</h3><p>Connect technical concepts to projects or real situations.</p></div>
          <div><span>04</span><h3>Improve</h3><p>Review your answers and make them clearer and more accurate.</p></div>
        </div>
      </section>

      <p className="interview-disclaimer">This is a question-practice prototype. Suggested answers are learning references, not an AI evaluation of your response. Your notes and progress are currently stored only in page memory.</p>
    </div>
  );
}

export default InterviewPrep;
