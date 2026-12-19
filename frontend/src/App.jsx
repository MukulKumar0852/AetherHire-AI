
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

function App() {

  // ========================
  // Layout State
  // ========================

  const [activePage, setActivePage] =
    useState("dashboard");

  // ========================
  // Helpers
  // ========================

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const authHeader = () => {
    const token = getToken();

    return {
      headers: {
        Authorization: token
          ? `Bearer ${token}`
          : "",
      },
    };
  };

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // ========================
  // Resume States
  // ========================

  const [file, setFile] = useState(null);

  const [jobDescription, setJobDescription] =
    useState("");

  const [result, setResult] = useState(null);

  // ========================
  // Loading
  // ========================

  const [loading, setLoading] = useState(false);

  // ========================
  // Career AI
  // ========================

  const [chatMessage, setChatMessage] =
    useState("");

  const [chatResponse, setChatResponse] =
    useState("");

  // ========================
  // Interview Agent
  // ========================

  const [
    interviewQuestions,
    setInterviewQuestions
  ] = useState("");

  // ========================
  // Roadmap Agent
  // ========================

  const [roadmap, setRoadmap] = useState("");

  // ========================
  // Admin Contact Messages
  // ========================

  const [contactMessages, setContactMessages] =
    useState([]);

  const [contactLoading, setContactLoading] =
    useState(false);

  const [contactError, setContactError] =
    useState("");

  const [selectedMessage, setSelectedMessage] =
    useState(null);

  // ========================
  // Voice Recognition
  // ========================

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // ========================
  // Voice Auto Fill
  // ========================

  useEffect(() => {
    setChatMessage(transcript);
  }, [transcript]);

  // ========================
  // Session Protection
  // ========================

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
    }
  }, []);

  // ========================
  // Upload Resume
  // ========================

  const uploadResume = async () => {

    if (!file) {
      alert("Please upload resume");
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Session expired");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      formData.append(
        "job_description",
        jobDescription
      );

      const response = await axios.post(
        "http://127.0.0.1:8000/upload-resume",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(response.data);

    } catch (error) {
      console.log(error);
      alert("Resume analysis failed");

    } finally {
      setLoading(false);
    }
  };

  // ========================
  // AI Chat
  // ========================

  const askAI = async () => {

    if (!chatMessage) {
      alert("Please enter question");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/chat",
        {
          message: chatMessage,
        },
        authHeader()
      );

      setChatResponse(response.data.response);

    } catch (error) {
      console.log(error);
      alert("AI Chat Error");
    }
  };

  // ========================
  // Interview Questions
  // ========================

  const generateQuestions = async () => {

    if (!result?.resume_text) {
      alert("Please analyze resume first");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/interview-questions",
        {
          resume_text: result.resume_text,
        },
        authHeader()
      );

      setInterviewQuestions(response.data.questions);

    } catch (error) {
      console.log(error);
      alert("Interview Agent Error");
    }
  };

  // ========================
  // Roadmap
  // ========================

  const generateRoadmap = async () => {

    if (!result?.resume_text) {
      alert("Please analyze resume first");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/generate-roadmap",
        {
          resume_text: result.resume_text,
        },
        authHeader()
      );

      setRoadmap(response.data.roadmap);

    } catch (error) {
      console.log(error);
      alert("Roadmap Error");
    }
  };

  // ========================
  // Fetch Contact Messages
  // ========================

  const fetchContactMessages = async () => {

    try {
      setContactLoading(true);
      setContactError("");

      const response = await axios.get(
        "http://127.0.0.1:8000/contact/",
        authHeader()
      );

      setContactMessages(response.data);

    } catch (error) {
      console.log(error);

      if (error.response?.status === 403) {
        setContactError(
          "Access denied. Admin access required."
        );

      } else if (error.response?.status === 401) {
        setContactError(
          "Session expired. Please log in again."
        );

      } else {
        setContactError(
          "Unable to load contact messages."
        );
      }

    } finally {
      setContactLoading(false);
    }
  };

  // ========================
  // Update Contact Status
  // ========================

  const updateContactStatus = async (
    messageId,
    newStatus
  ) => {

    try {
      await axios.patch(
        `http://127.0.0.1:8000/contact/${messageId}`,
        {
          status: newStatus,
        },
        authHeader()
      );

      setContactMessages((previousMessages) =>
        previousMessages.map((message) =>
          message.id === messageId
            ? { ...message, status: newStatus }
            : message
        )
      );

      setSelectedMessage((previous) =>
        previous?.id === messageId
          ? { ...previous, status: newStatus }
          : previous
      );

      alert("Message status updated successfully.");

    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
        "Status update failed."
      );
    }
  };

  // ========================
  // Delete Contact Message
  // ========================

  const deleteContactMessage = async (messageId) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/contact/${messageId}`,
        authHeader()
      );

      setContactMessages((previousMessages) =>
        previousMessages.filter(
          (message) => message.id !== messageId
        )
      );

      setSelectedMessage((previous) =>
        previous?.id === messageId ? null : previous
      );

      alert("Contact message deleted successfully.");

    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
        "Message deletion failed."
      );
    }
  };

  // ========================
  // Browser Support
  // ========================

  if (!browserSupportsSpeechRecognition) {
    return (
      <h2>
        Browser doesn't support speech recognition.
      </h2>
    );
  }

  // ========================
  // UI
  // ========================

  return (

    <div className="app-layout">

      {/* ================= NAVBAR ================= */}

      <div className="top-navbar">

        <div className="logo-area">

          <h2>AetherHire AI</h2>

          <span className="logo-badge">
            AI SaaS
          </span>

        </div>

        <div className="nav-right">

          <div className="user-badge">
            👤 {user?.username || "User"}
          </div>

          <button
            className="logout-btn"
            onClick={() => {

              localStorage.removeItem("token");

              localStorage.removeItem("user");

              window.location.href = "/login";

            }}
          >
            Logout
          </button>

        </div>

      </div>

      {/* ================= MAIN ================= */}

      <div className="main-layout">

        {/* ================= SIDEBAR ================= */}

        <div className="sidebar">

          <div
            className={`sidebar-item ${
              activePage === "dashboard" ? "active" : ""
            }`}
            onClick={() => setActivePage("dashboard")}
          >
            🏠 Dashboard
          </div>

          <div
            className={`sidebar-item ${
              activePage === "resume" ? "active" : ""
            }`}
            onClick={() => setActivePage("resume")}
          >
            📄 Resume Analyzer
          </div>

          <div
            className={`sidebar-item ${
              activePage === "chat" ? "active" : ""
            }`}
            onClick={() => setActivePage("chat")}
          >
            🤖 AI Assistant
          </div>

          <div
            className={`sidebar-item ${
              activePage === "voice" ? "active" : ""
            }`}
            onClick={() => setActivePage("voice")}
          >
            🎤 Voice Assistant
          </div>

          <div
            className={`sidebar-item ${
              activePage === "roadmap" ? "active" : ""
            }`}
            onClick={() => setActivePage("roadmap")}
          >
            🧠 Career Roadmap
          </div>

          {/* Admin Contact Messages */}

          <div
            className={`sidebar-item ${
              activePage === "contacts" ? "active" : ""
            }`}
            onClick={() => {
              setActivePage("contacts");
              setSelectedMessage(null);
              fetchContactMessages();
            }}
          >
            📩 Contact Messages
          </div>

        </div>

        {/* ================= CONTENT ================= */}

        <div className="content-area">

          <h1 className="title">
            AetherHire AI
          </h1>

          <p className="subtitle">
            Multi-Agent AI Career Intelligence Platform
          </p>

          {/* ================= DASHBOARD ================= */}

          {activePage === "dashboard" && (

            <>

              <div className="welcome-box">

                <h2>
                  Welcome back, {user?.username || "User"} 👋
                </h2>

                <p>
                  Your AI career workspace is ready.
                </p>

              </div>

              <div className="agent-grid">

                <div className="agent-card">

                  <h3>📄 Resume Analyzer</h3>

                  <p>
                    AI-powered ATS analysis and skill extraction.
                  </p>

                </div>

                <div className="agent-card">

                  <h3>🤖 Career Assistant</h3>

                  <p>
                    Smart AI guidance for career growth.
                  </p>

                </div>

                <div className="agent-card">

                  <h3>🎯 Interview Agent</h3>

                  <p>
                    Personalized interview preparation.
                  </p>

                </div>

                <div className="agent-card">

                  <h3>🧠 Roadmap Agent</h3>

                  <p>
                    AI learning roadmap generator.
                  </p>

                </div>

              </div>

            </>

          )}

          {/* ================= RESUME ================= */}

          {activePage === "resume" && (

            <div className="upload-box">

              <input
                type="file"
                onChange={(e) =>
                  setFile(e.target.files[0])
                }
              />

              <textarea
                placeholder="Paste Job Description..."
                value={jobDescription}
                onChange={(e) =>
                  setJobDescription(e.target.value)
                }
              />

              <button onClick={uploadResume}>
                {loading ? "AI Working..." : "Analyze Resume"}
              </button>

              {loading && (
                <div className="loading">
                  AI analyzing your resume...
                </div>
              )}

              {result && (

                <div className="result-box">

                  <div className="score-card">

                    <h2>ATS Score</h2>

                    <div className="score">
                      {result.ai_analysis?.ats_score}/10
                    </div>

                  </div>

                </div>

              )}

              <button onClick={generateQuestions}>
                Generate Interview Questions
              </button>

              {interviewQuestions && (
                <div className="chat-response">
                  {interviewQuestions}
                </div>
              )}

            </div>

          )}

          {/* ================= CHAT ================= */}

          {activePage === "chat" && (

            <div className="section">

              <h2>AI Career Assistant</h2>

              <textarea
                placeholder="Ask AI about career..."
                value={chatMessage}
                onChange={(e) =>
                  setChatMessage(e.target.value)
                }
              />

              <button onClick={askAI}>
                Ask AI
              </button>

              {chatResponse && (
                <div className="chat-response">
                  {chatResponse}
                </div>
              )}

            </div>

          )}

          {/* ================= VOICE ================= */}

          {activePage === "voice" && (

            <div className="section">

              <h2>Voice Assistant</h2>

              <div className="voice-menu">

                <button
                  onClick={() =>
                    SpeechRecognition.startListening({
                      continuous: true,
                    })
                  }
                >
                  🎤 Start Voice
                </button>

                <button onClick={SpeechRecognition.stopListening}>
                  ⛔ Stop Voice
                </button>

                <button onClick={resetTranscript}>
                  🔄 Clear
                </button>

              </div>

              <p className="mic-status">
                {listening ? "Listening..." : "Stopped"}
              </p>

              <div className="chat-response">
                {transcript}
              </div>

            </div>

          )}

          {/* ================= ROADMAP ================= */}

          {activePage === "roadmap" && (

            <div className="section">

              <h2>Career Roadmap</h2>

              <button onClick={generateRoadmap}>
                Generate Roadmap
              </button>

              {roadmap && (
                <div className="chat-response">
                  {roadmap}
                </div>
              )}

            </div>

          )}

          {/* ================= CONTACT MESSAGES ================= */}

          {activePage === "contacts" && (

            <div className="section">

              <h2>📩 Contact Messages</h2>

              <p>
                Manage messages submitted through your website's Contact form.
              </p>

              <button
                onClick={fetchContactMessages}
                disabled={contactLoading}
              >
                {contactLoading
                  ? "Loading..."
                  : "🔄 Refresh Messages"}
              </button>

              {contactLoading && (
                <p>Loading contact messages...</p>
              )}

              {contactError && (
                <p style={{ color: "#f87171" }}>
                  {contactError}
                </p>
              )}

              {!contactLoading && !contactError && (

                <>

                  <h3>
                    Total Messages: {contactMessages.length}
                  </h3>

                  {contactMessages.length === 0 ? (

                    <p>No contact messages found.</p>

                  ) : (

                    <div className="contact-message-list">

                      {contactMessages.map((message) => (

                        <div
                          className="agent-card"
                          key={message.id}
                          style={{ marginBottom: "20px" }}
                        >

                          <h3>{message.subject}</h3>

                          <p>
                            <strong>Name:</strong> {message.name}
                          </p>

                          <p>
                            <strong>Email:</strong> {message.email}
                          </p>

                          <p>
                            <strong>Type:</strong> {message.request_type}
                          </p>

                          <p>
                            <strong>Status:</strong> {message.status}
                          </p>

                          <p>
                            <strong>Date:</strong>{" "}
                            {new Date(message.created_at).toLocaleString()}
                          </p>

                          <button
                            onClick={() =>
                              setSelectedMessage(message)
                            }
                          >
                            View Message
                          </button>

                          <select
                            value={message.status}
                            onChange={(e) =>
                              updateContactStatus(
                                message.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="Pending">
                              Pending
                            </option>

                            <option value="In Progress">
                              In Progress
                            </option>

                            <option value="Resolved">
                              Resolved
                            </option>

                          </select>

                          <button
                            onClick={() =>
                              deleteContactMessage(message.id)
                            }
                            style={{ background: "#dc2626" }}
                          >
                            Delete
                          </button>

                        </div>

                      ))}

                    </div>

                  )}

                </>

              )}

              {/* Selected Message Details */}

              {selectedMessage && (

                <div className="agent-card">

                  <h2>Message Details</h2>

                  <p>
                    <strong>From:</strong> {selectedMessage.name}
                  </p>

                  <p>
                    <strong>Email:</strong> {selectedMessage.email}
                  </p>

                  <p>
                    <strong>Subject:</strong> {selectedMessage.subject}
                  </p>

                  <p>
                    <strong>Request Type:</strong>{" "}
                    {selectedMessage.request_type}
                  </p>

                  <p>
                    <strong>Status:</strong> {selectedMessage.status}
                  </p>

                  <p>
                    <strong>Message:</strong>
                  </p>

                  <p style={{ whiteSpace: "pre-wrap" }}>
                    {selectedMessage.message}
                  </p>

                  <button
                    onClick={() => setSelectedMessage(null)}
                  >
                    Close
                  </button>

                </div>

              )}

            </div>

          )}

        </div>

      </div>

    </div>

  );
}

export default App;
