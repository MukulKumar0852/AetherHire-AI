// ===============================
// PHASE 2 PROFESSIONAL DASHBOARD
// UPDATED + ALL FEATURES PRESERVED
// SAFE AI ASSISTANT UPGRADE
// ===============================

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import FloatingAssistant from "../components/FloatingAssistant";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import API_BASE_URL from "../config/api";

import AdminAnalytics from "../components/AdminAnalytics";
import AdminUsers from "../components/AdminUsers";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { motion, AnimatePresence } from "framer-motion";

import {
  FaHome,
  FaRobot,
  FaFileAlt,
  FaBrain,
  FaMicrophone,
  FaSignOutAlt,
  FaChartLine,
  FaBriefcase,
  FaMoon,
  FaSun,
  FaCheckCircle,
  FaBell,
  FaUserCircle,
  FaCode,
  FaTools,
  FaLightbulb,
  FaBullseye,
  FaDownload,
  FaFire,
  FaUsers,
} from "react-icons/fa";

import { jsPDF } from "jspdf";

import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

import "../App.css";

function Dashboard() {

  // =========================
  // THEME
  // =========================

  const [darkMode, setDarkMode] =
    useState(true);

  // =========================
  // ACTIVE PAGE
  // =========================

  const [activePage, setActivePage] =
    useState("dashboard");

  // =========================
  // PROFILE / NOTIFICATION
  // =========================

  const [showProfile,
    setShowProfile] =
    useState(false);

  const [showNotifications,
    setShowNotifications] =
    useState(false);

  // =========================
  // TIME
  // =========================

  const [currentTime,
    setCurrentTime] =
    useState(new Date());

  // =========================
  // RESUME
  // =========================

  const [file, setFile] =
    useState(null);

  const [jobDescription,
    setJobDescription] =
    useState("");

  const [result, setResult] =
    useState(null);

  // =========================
  // LOADING
  // =========================

  const [loading, setLoading] =
    useState(false);

  // =========================
  // CHAT
  // =========================

  const [chatMessage,
    setChatMessage] =
    useState("");

  const [messages,
    setMessages] =
    useState([]);

  // NEW SAFE CHAT FEATURES

  const [isTyping,
    setIsTyping] =
    useState(false);

  const chatEndRef = useRef(null);

  // =========================
  // TIMELINE
  // =========================

  const [timelineData,
    setTimelineData] =
    useState([]);

  // =========================
  // INTERVIEW
  // =========================

  const [
    interviewQuestions,
    setInterviewQuestions,
  ] = useState("");

  // =========================
  // ROADMAP
  // =========================

  const [roadmap,
    setRoadmap] =
    useState("");

  // =========================
  // CONTACT MESSAGES
  // =========================

  const [isAdmin, setIsAdmin] = useState(false);
  const [contactMessages, setContactMessages] = useState([]);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [contactStatusFilter, setContactStatusFilter] = useState("All");



  // =========================
  // USER
  // =========================

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  // =========================
  // ANALYTICS
  // =========================

  const analyticsData = [
    { name: "Mon", score: 2 },
    { name: "Tue", score: 4 },
    { name: "Wed", score: 5 },
    { name: "Thu", score: 7 },
    { name: "Fri", score: 8 },
    { name: "Sat", score: 9 },
    { name: "Sun", score: 10 },
  ];

  // =========================
  // SPEECH
  // =========================

  const {
    transcript,
    listening,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // =========================
  // LIVE CLOCK
  // =========================

  useEffect(() => {

    const timer =
      setInterval(() => {

        setCurrentTime(
          new Date()
        );

      }, 1000);

    return () =>
      clearInterval(timer);

  }, []);

  // =========================
  // AUTO SCROLL CHAT
  // =========================

  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });

  }, [messages, isTyping]);

  // =========================
  // THEME SWITCH
  // =========================

  useEffect(() => {

    if (darkMode) {

      document.body.classList.add(
        "dark-mode"
      );

      document.body.classList.remove(
        "light-mode"
      );

    } else {

      document.body.classList.add(
        "light-mode"
      );

      document.body.classList.remove(
        "dark-mode"
      );
    }

  }, [darkMode]);

  // =========================
  // SPEECH AUTO FILL
  // =========================

  useEffect(() => {

    if (transcript) {

      setChatMessage(transcript);
    }

  }, [transcript]);

  // =========================
  // TIMELINE
  // =========================

  const addTimelineActivity = (
    icon,
    title
  ) => {

    const newActivity = {
      icon,
      title,
      createdAt: new Date(),
    };

    setTimelineData((prev) => [
      newActivity,
      ...prev,
    ]);
  };

  const normalizeText = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const extractKeywords = (text) => {
    const stopWords = [
      "skills",
      "years",
      "experience",
      "with",
      "and",
      "the",
      "that",
      "this",
      "from",
      "for",
      "using",
      "your",
      "work",
      "ability",
      "including",
      "team",
      "role",
      "project",
    ];

    return Array.from(
      new Set(
        normalizeText(text)
          .split(" ")
          .filter(
            (word) =>
              word.length > 4 &&
              !stopWords.includes(word)
          )
      )
    );
  };

  const buildKeywordMatch = (
    resumeText,
    jobText
  ) => {
    if (!resumeText || !jobText) {
      return {
        matched: [],
        missing: [],
      };
    }

    const resumeWords = new Set(
      extractKeywords(resumeText)
    );

    const jobWords = extractKeywords(jobText);

    const matched = jobWords.filter((word) =>
      resumeWords.has(word)
    );

    const missing = jobWords.filter(
      (word) => !resumeWords.has(word)
    );

    return {
      matched: matched.slice(0, 8),
      missing: missing.slice(0, 8),
    };
  };

  const getStrengthMeterValue = () => {
    if (!result?.ai_analysis) {
      return 0;
    }

    const base =
      (result.ai_analysis.ats_score || 0) * 10;
    const strengthsBonus =
      (result.ai_analysis.strengths?.length || 0) * 5;
    const missingPenalty =
      (result.ai_analysis.missing_skills?.length || 0) * 4;

    return Math.max(
      0,
      Math.min(
        100,
        base + strengthsBonus - missingPenalty
      )
    );
  };

  const keywordData = buildKeywordMatch(
    result?.resume_text,
    result?.job_description || jobDescription
  );

  const computedStrengthValue =
    getStrengthMeterValue();

  const downloadPdfReport = () => {

  if (!result?.ai_analysis) {
    alert("Analyze resume first.");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");

  const keywordData = buildKeywordMatch(
    result.resume_text,
    result.job_description || jobDescription
  );

  const computedStrengthValue = getStrengthMeterValue();

  // ============================
  // Extract Candidate Name
  // ============================

  const summary =
    result.ai_analysis.professional_summary || "";

  let candidateName = "Candidate";

  const match = summary.match(/^([A-Za-z ]+)/);

  if (match) {
    candidateName = match[1].trim();
  }

  let y = 20;

  // ============================
  // COVER HEADER
  // ============================

  doc.setFillColor(109,40,217);

  doc.roundedRect(
    10,
    10,
    190,
    34,
    5,
    5,
    "F"
  );

  doc.setTextColor(255,255,255);

  doc.setFont("helvetica","bold");
  doc.setFontSize(22);

  doc.text(
    "AetherHire AI",
    105,
    23,
    {align:"center"}
  );

  doc.setFontSize(13);

  doc.setFont(
    "helvetica",
    "normal"
  );

  doc.text(
    "Professional Resume Analysis Report",
    105,
    31,
    {align:"center"}
  );

  doc.setFontSize(10);

  doc.text(
    new Date().toLocaleString(),
    105,
    38,
    {align:"center"}
  );

  y = 55;

  // ============================
  // Candidate Information
  // ============================

  doc.setFillColor(248,250,252);

  doc.roundedRect(
    15,
    y,
    180,
    32,
    4,
    4,
    "F"
  );

  doc.setDrawColor(220);

  doc.roundedRect(
    15,
    y,
    180,
    32,
    4,
    4
  );

  doc.setFont(
    "helvetica",
    "bold"
  );

  doc.setFontSize(13);

  doc.setTextColor(109,40,217);

  doc.text(
    "Candidate Information",
    20,
    y+8
  );

  doc.setFontSize(11);

  doc.setTextColor(60);

  doc.setFont(
    "helvetica",
    "normal"
  );

  doc.text(
    `Candidate : ${candidateName}`,
    20,
    y+18
  );

  doc.text(
    `Report Date : ${new Date().toLocaleDateString()}`,
    20,
    y+26
  );

  doc.text(
    `Generated By : AetherHire AI`,
    110,
    y+18
  );

  doc.text(
    `Report Type : ATS Resume Analysis`,
    110,
    y+26
  );

  y += 45;
  // ==========================================
// EXECUTIVE DASHBOARD
// ==========================================

// ATS CARD

doc.setFillColor(99,102,241);

doc.roundedRect(
15,
y,
55,
38,
4,
4,
"F"
);

doc.setTextColor(255,255,255);

doc.setFont("helvetica","bold");

doc.setFontSize(11);

doc.text(
"ATS SCORE",
42.5,
y+9,
{
align:"center"
}
);

doc.setFontSize(24);

doc.text(
`${result.ai_analysis.ats_score}/10`,
42.5,
y+23,
{
align:"center"
}
);

doc.setFontSize(10);

doc.text(
"Overall ATS",
42.5,
y+32,
{
align:"center"
}
);


// MATCH CARD

doc.setFillColor(14,165,233);

doc.roundedRect(
78,
y,
55,
38,
4,
4,
"F"
);

doc.setFontSize(11);

doc.text(
"JOB MATCH",
105,
y+9,
{
align:"center"
}
);

doc.setFontSize(24);

doc.text(
`${Math.round(result.ai_analysis.ats_score*10)}%`,
105,
y+23,
{
align:"center"
}
);

doc.setFontSize(10);

doc.text(
"Compatibility",
105,
y+32,
{
align:"center"
}
);


// STRENGTH CARD

doc.setFillColor(34,197,94);

doc.roundedRect(
141,
y,
55,
38,
4,
4,
"F"
);

doc.setFontSize(11);

doc.text(
"STRENGTH",
168,
y+9,
{
align:"center"
}
);

doc.setFontSize(24);

doc.text(
`${computedStrengthValue}%`,
168,
y+23,
{
align:"center"
}
);

doc.setFontSize(10);

doc.text(
"Resume Quality",
168,
y+32,
{
align:"center"
}
);

doc.setTextColor(0);

y += 48;


// ==========================================
// OVERALL RATING
// ==========================================

let rating = "";
let ratingColor = [];

const score = result.ai_analysis.ats_score || 0;

if(score >= 9){

rating = "Excellent";

ratingColor = [34,197,94];

}
else if(score >= 8){

rating = "Very Good";

ratingColor = [59,130,246];

}
else if(score >= 7){

rating = "Good";

ratingColor = [249,115,22];

}
else{

rating = "Needs Improvement";

ratingColor = [239,68,68];

}

doc.setFillColor(
245,
245,
255
);

doc.roundedRect(
15,
y,
181,
18,
3,
3,
"F"
);

doc.setDrawColor(
...ratingColor
);

doc.setLineWidth(0.6);

doc.roundedRect(
15,
y,
181,
18,
3,
3
);

doc.setTextColor(
...ratingColor
);

doc.setFont(
"helvetica",
"bold"
);

doc.setFontSize(
12
);

doc.text(
`Overall Rating : ${rating}`,
105,
y+11,
{
align:"center"
}
);

doc.setTextColor(0);

y += 28;


// ==========================================
// EXECUTIVE SUMMARY
// ==========================================

doc.setFillColor(
248,
250,
252
);

doc.roundedRect(
15,
y,
181,
46,
4,
4,
"F"
);

doc.setFillColor(
109,
40,
217
);

doc.roundedRect(
15,
y,
181,
8,
4,
4,
"F"
);

doc.setFont(
"helvetica",
"bold"
);

doc.setTextColor(255);

doc.setFontSize(12);

doc.text(
"Executive Summary",
20,
y+5.5
);

doc.setTextColor(50);

doc.setFont(
"helvetica",
"normal"
);

doc.setFontSize(10);

const executiveSummary = doc.splitTextToSize(

result.ai_analysis.professional_summary ||

"No professional summary available.",

168

);

doc.text(
executiveSummary,
20,
y+16
);

y += executiveSummary.length * 5 + 22;
// ==========================================
// TECHNICAL SKILLS
// ==========================================

if (y > 235) {
  doc.addPage();
  y = 20;
}

doc.setFont("helvetica", "bold");
doc.setFontSize(14);
doc.setTextColor(109,40,217);

doc.text("Technical Skills",15,y);

y += 10;

let x = 15;

const skills =
result.ai_analysis.technical_skills || [];

doc.setFontSize(10);

skills.forEach((skill)=>{

  const width =
  doc.getTextWidth(skill)+10;

  if(x+width>190){

    x=15;

    y+=11;

  }

  doc.setFillColor(232,240,254);

  doc.roundedRect(
    x,
    y-6,
    width,
    8,
    3,
    3,
    "F"
  );

  doc.setTextColor(37,99,235);

  doc.text(
    skill,
    x+5,
    y
  );

  x += width+4;

});

y += 18;


// ==========================================
// STRENGTHS
// ==========================================

if (y > 235) {
  doc.addPage();
  y = 20;
}

doc.setFillColor(236,253,245);

doc.roundedRect(
15,
y,
181,
10,
3,
3,
"F"
);

doc.setFont("helvetica","bold");
doc.setFontSize(13);
doc.setTextColor(22,163,74);

doc.text(
"Strengths",
20,
y+7
);

y += 17;

doc.setFont("helvetica","normal");
doc.setFontSize(10);
doc.setTextColor(40);

(result.ai_analysis.strengths || []).forEach((item)=>{

  if(y>270){

    doc.addPage();

    y=20;

  }

  const lines =
  doc.splitTextToSize(
    "✓ "+item,
    165
  );

  doc.text(
    lines,
    20,
    y
  );

  y += lines.length*6;

});


// ==========================================
// MISSING SKILLS
// ==========================================

y += 5;

if (y > 235) {
  doc.addPage();
  y = 20;
}

doc.setFillColor(254,242,242);

doc.roundedRect(
15,
y,
181,
10,
3,
3,
"F"
);

doc.setFont("helvetica","bold");
doc.setFontSize(13);
doc.setTextColor(220,38,38);

doc.text(
"Missing Skills",
20,
y+7
);

y += 17;

doc.setFont("helvetica","normal");
doc.setFontSize(10);
doc.setTextColor(40);

(result.ai_analysis.missing_skills || []).forEach((item)=>{

  if(y>270){

    doc.addPage();

    y=20;

  }

  const lines =
  doc.splitTextToSize(
    "• "+item,
    165
  );

  doc.text(
    lines,
    20,
    y
  );

  y += lines.length*6;

});


// ==========================================
// IMPROVEMENT SUGGESTIONS
// ==========================================

y += 5;

if (y > 235) {
  doc.addPage();
  y = 20;
}

doc.setFillColor(255,248,235);

doc.roundedRect(
15,
y,
181,
10,
3,
3,
"F"
);

doc.setFont("helvetica","bold");
doc.setFontSize(13);
doc.setTextColor(217,119,6);

doc.text(
"Improvement Suggestions",
20,
y+7
);

y += 17;

doc.setFont("helvetica","normal");
doc.setFontSize(10);
doc.setTextColor(40);

(result.ai_analysis.improvement_suggestions || []).forEach((item)=>{

  if(y>270){

    doc.addPage();

    y=20;

  }

  const lines =
  doc.splitTextToSize(
    "• "+item,
    165
  );

  doc.text(
    lines,
    20,
    y
  );

  y += lines.length*6;

});


// ==========================================
// KEYWORD ANALYSIS
// ==========================================

y += 5;

if (y > 220) {
  doc.addPage();
  y = 20;
}

doc.setFont("helvetica","bold");
doc.setFontSize(15);
doc.setTextColor(109,40,217);

doc.text(
"Keyword Analysis",
15,
y
);

y += 12;


// MATCHED

doc.setFillColor(220,252,231);

doc.roundedRect(
15,
y,
86,
12,
3,
3,
"F"
);

doc.setFontSize(12);
doc.setTextColor(22,163,74);

doc.text(
"Matched Keywords",
20,
y+8
);

y += 17;

doc.setFontSize(10);
doc.setTextColor(40);

const matched =
keywordData.matched.length
?
keywordData.matched.join(", ")
:
"None";

doc.text(
doc.splitTextToSize(
matched,
170
),
20,
y
);

y += 18;


// MISSING

doc.setFillColor(254,226,226);

doc.roundedRect(
15,
y,
86,
12,
3,
3,
"F"
);

doc.setFontSize(12);
doc.setTextColor(220,38,38);

doc.text(
"Missing Keywords",
20,
y+8
);

y += 17;

doc.setFontSize(10);
doc.setTextColor(40);

const missing =
keywordData.missing.length
?
keywordData.missing.join(", ")
:
"Excellent! No major missing keywords.";

doc.text(
doc.splitTextToSize(
missing,
170
),
20,
y
);


// ==========================================
// FOOTER
// ==========================================

const totalPages =
doc.internal.getNumberOfPages();

for(let i=1;i<=totalPages;i++){

  doc.setPage(i);

  doc.setDrawColor(220);

  doc.line(
    15,
    285,
    195,
    285
  );

  doc.setFontSize(9);

  doc.setTextColor(120);

  // Left
  doc.text(
    "Generated by AetherHire AI",
    15,
    291
  );

  // Center
  doc.text(
    `Page ${i} of ${totalPages}`,
    105,
    291,
    {
      align:"center"
    }
  );

  // Right
  doc.setFont(
    "times",
    "italic"
  );

  doc.setFontSize(10);

  doc.setTextColor(109,40,217);

  doc.text(
    "Developed by Mukul Pandey",
    195,
    291,
    {
      align:"right"
    }
  );

}

doc.save(
"AetherHireAI_Resume_Report.pdf"
);
  }
  // =========================
  // FORMAT TIME
  // =========================

  const formatTimeAgo = (
    createdAt
  ) => {

    const seconds =
      Math.floor(
        (new Date() -
          new Date(createdAt)) / 1000
      );

    if (seconds < 60) {
      return "Just now";
    }

    const minutes =
      Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes} mins ago`;
    }

    const hours =
      Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hours ago`;
    }

    const days =
      Math.floor(hours / 24);

    return `${days} days ago`;
  };

  // =========================
  // RESUME ANALYSIS
  // =========================

  const uploadResume =
    async () => {

    if (!file) {

      alert(
        "Please upload resume"
      );

      return;
    }

    try {

      setLoading(true);

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      formData.append(
        "job_description",
        jobDescription
      );


const token = localStorage.getItem("token");

if (!token) {
  alert("Please login to analyze your resume.");
  return;
}

const response = await axios.post(
  `${API_BASE_URL}/upload-resume`,
  formData,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      setResult({
        ...response.data,
        job_description:
          jobDescription,
      });

      addTimelineActivity(
        "📄",
        "Resume Uploaded"
      );

      setActivePage(
        "dashboard"
      );


} catch (error) {

  console.log("Resume Analysis Error:", error);

  const message =
    error.response?.data?.detail ||
    "Resume analysis failed. Please try again.";

  alert(message);

} finally {

  setLoading(false);
}
  };

  // =========================
  // AI CHAT
  // =========================

  const askAI = async () => {

    if (!chatMessage.trim()) {

      alert("Enter message");

      return;
    }

    const userMessage = {
      type: "user",
      text: chatMessage,
      time: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    const currentMessage =
      chatMessage;

    setChatMessage("");

    setIsTyping(true);

    try {



const token = localStorage.getItem("token");

if (!token) {
  setIsTyping(false);
  alert("Please login to use AI Assistant.");
  return;
}

const response = await axios.post(
  `${API_BASE_URL}/chat`,
  {
    message: currentMessage,
  },
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      setTimeout(() => {

        const aiMessage = {
          type: "ai",
          text:
            response.data.response,
          time:
            new Date().toLocaleTimeString(),
        };

        setMessages((prev) => [
          ...prev,
          aiMessage,
        ]);

        setIsTyping(false);

      }, 1200);

      addTimelineActivity(
        "🤖",
        "AI Chat Used"
      );

    } catch (error) {

      console.log(error);

      setIsTyping(false);

      alert("AI Chat Failed");
    }
  };

  // =========================
  // INTERVIEW QUESTIONS
  // =========================

const generateQuestions = async () => {
  if (!result?.resume_text) {
    alert("Analyze Resume First");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to generate interview questions.");
      return;
    }

    const response = await axios.post(
      `${API_BASE_URL}/interview-questions`,
      {
        resume_text: result.resume_text,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setInterviewQuestions(response.data.questions);

    addTimelineActivity(
      "💼",
      "Interview Questions Generated"
    );

  } catch (error) {
    console.log("Interview Questions Error:", error);

    const message =
      error.response?.data?.detail ||
      "Interview Questions Failed";

    alert(message);
  }
};

  // =========================
  // ROADMAP
  // =========================

const generateRoadmap = async () => {

  if (!result?.resume_text) {
    alert("Analyze Resume First");
    return;
  }

  try {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to generate your career roadmap.");
      return;
    }

    const response = await axios.post(
      `${API_BASE_URL}/generate-roadmap`,
      {
        resume_text: result.resume_text,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setRoadmap(response.data.roadmap);

    addTimelineActivity(
      "🧠",
      "Career Roadmap Created"
    );

  } catch (error) {

    console.log("Roadmap Generation Error:", error);

    const message =
      error.response?.data?.detail ||
      "Roadmap Failed. Please try again.";

    alert(message);
  }
};
  // =========================
  // CONTACT MESSAGE FUNCTIONS
  // =========================

  const getContactAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };


  const filteredContactMessages = contactMessages.filter((item) => {
    const search = contactSearch.trim().toLowerCase();

    const matchesSearch =
      item.name?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search) ||
      item.subject?.toLowerCase().includes(search);

    const matchesStatus =
      contactStatusFilter === "All" ||
      item.status === contactStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingContactCount = contactMessages.filter(
    (item) => item.status === "Pending"
  ).length;

const fetchContactMessages = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setContactError("Please log in again.");
      return;
    }

    try {
      setContactLoading(true);
      setContactError("");

      const response = await axios.get(
        `${API_BASE_URL}/contact/`,
        getContactAuthConfig()
      );

      setContactMessages(
        Array.isArray(response.data) ? response.data : []
      );

      setIsAdmin(true);

    } catch (error) {
      console.error("Contact messages error:", error);

      if (error.response?.status === 403) {
        setIsAdmin(false);
        setContactError("Admin access required.");
      } else if (error.response?.status === 401) {
        setContactError("Your session has expired. Please log in again.");
      } else {
        setContactError(
          error.response?.data?.detail ||
          "Unable to load messages. Check that your backend is running."
        );
      }
    } finally {
      setContactLoading(false);
    }
  };

  const updateContactStatus = async (id, status) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/contact/${id}`,
        { status },
        getContactAuthConfig()
      );

      setContactMessages((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );

    } catch (error) {
      console.error("Status update error:", error);
      alert(error.response?.data?.detail || "Could not update message.");
    }
  };

  const deleteContactMessage = async (id) => {
    if (!window.confirm("Delete this message permanently?")) {
      return;
    }

    try {
      await axios.delete(
        `${API_BASE_URL}/contact/${id}`,
        getContactAuthConfig()
      );

      setContactMessages((previous) =>
        previous.filter((item) => item.id !== id)
      );

    } catch (error) {
      console.error("Delete message error:", error);
      alert(error.response?.data?.detail || "Could not delete message.");
    }
  };

  // Check administrator access when dashboard loads
  useEffect(() => {
    fetchContactMessages();
  }, []);

  // =========================
  // LOGOUT
  // =========================

  const logout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    window.location.href =
      "/login";
  };

  // =========================
  // SPEECH SUPPORT
  // =========================

  if (
    !browserSupportsSpeechRecognition
  ) {

    return (
      <h2>
        Browser doesn't support speech recognition.
      </h2>
    );
  }

  return (

    <div className={`app-layout ${
      darkMode
        ? "dark-mode"
        : "light-mode"
    }`}>

      {/* ========================= */}
      {/* TOP NAVBAR */}
      {/* ========================= */}

      <div className="top-navbar">

        <div className="logo-area">

          <h2>
            AetherHire AI
          </h2>

          <span className="logo-tag">
            Next Gen AI Career Platform
          </span>

        </div>

        <div className="nav-right">

          <div className="header-status-group">

            <div className="status-widget">

              <span className="widget-label">
                DATE
              </span>

              <span className="widget-value">
                {
                  currentTime.toLocaleDateString()
                }
              </span>

            </div>

            <div className="status-widget">

              <span className="widget-label">
                TIME
              </span>

              <span className="widget-value">
                {
                  currentTime.toLocaleTimeString()
                }
              </span>

            </div>

            <div className="status-widget">

              <span className="widget-label">
                AI STATUS
              </span>

              <span className="widget-value">
                Ready
              </span>

            </div>

          </div>

          {/* NOTIFICATION */}

          <div className="notification-wrapper">

            <button
              className="notification-btn"
              onClick={() =>
                setShowNotifications(
                  !showNotifications
                )
              }
            >

              <FaBell />

            </button>

            <AnimatePresence>

              {
                showNotifications && (

                  <motion.div
                    className="notification-dropdown"
                    initial={{
                      opacity: 0,
                      y: -10,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                    }}
                  >

                    <p>
                      📄 Resume Updated
                    </p>

                    <p>
                      🤖 AI Suggestions Ready
                    </p>

                    <p>
                      💼 Interview Ready
                    </p>

                  </motion.div>
                )
              }

            </AnimatePresence>

          </div>

          {/* THEME */}

          <button
            className="theme-btn"
            onClick={() =>
              setDarkMode(
                !darkMode
              )
            }
          >

            {
              darkMode
                ? <FaSun />
                : <FaMoon />
            }

          </button>

          {/* PROFILE */}

<div className="profile-wrapper">

  <button
    className="profile-btn"
    onClick={() =>
      setShowProfile(
        !showProfile
      )
    }
  >

    <FaUserCircle className="profile-main-icon" />

    <div className="profile-meta">

      <span className="profile-name">
        {
          user?.username ||
          "User"
        }
      </span>

      <span className="profile-role">
        Premium User
      </span>

    </div>

  </button>

  <AnimatePresence>

    {
      showProfile && (

        <motion.div
          className="profile-dropdown"
          initial={{
            opacity: 0,
            y: -10,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: -10,
            scale: 0.95,
          }}
          transition={{
            duration: 0.2,
          }}
        >

          {/* PROFILE HEADER */}

          <div className="profile-dropdown-header">

            <div className="profile-avatar">

              <FaUserCircle />

            </div>

            <div className="profile-user-details">

              <h4>
                {
                  user?.username ||
                  "User"
                }
              </h4>

              <span>
                Premium AI Member
              </span>

            </div>

          </div>

          {/* MENU */}

          <div className="profile-menu">

            {/* PROFILE */}

            <motion.div
              whileHover={{
                x: 5,
              }}
              className="profile-menu-item"
              onClick={() => {

                setActivePage(
                  "dashboard"
                );

                setShowProfile(
                  false
                );

              }}
            >

              <span className="menu-icon">
                👤
              </span>

              <div>

                <h5>
                  My Profile
                </h5>

                <small>
                  View dashboard profile
                </small>

              </div>

            </motion.div>

            {/* SETTINGS */}

            <motion.div
              whileHover={{
                x: 5,
              }}
              className="profile-menu-item"
              onClick={() => {

                setDarkMode(
                  !darkMode
                );

                setShowProfile(
                  false
                );

              }}
            >

              <span className="menu-icon">
                ⚙️
              </span>

              <div>

                <h5>
                  Appearance
                </h5>

                <small>
                  Switch theme mode
                </small>

              </div>

            </motion.div>

            {/* AI STATUS */}

            <motion.div
              whileHover={{
                x: 5,
              }}
              className="profile-menu-item"
            >

              <span className="menu-icon">
                🤖
              </span>

              <div>

                <h5>
                  AI Status
                </h5>

                <small>
                  System working perfectly
                </small>

              </div>

            </motion.div>

            {/* MEMBERSHIP */}

            <motion.div
              whileHover={{
                x: 5,
              }}
              className="profile-menu-item"
            >

              <span className="menu-icon">
                💎
              </span>

              <div>

                <h5>
                  Membership
                </h5>

                <small>
                  Premium Activated
                </small>

              </div>

            </motion.div>

          </div>

          {/* FOOTER */}

          <div className="profile-dropdown-footer">

            <button
              className="profile-logout-btn"
              onClick={logout}
            >

              <FaSignOutAlt />

              Logout

            </button>

          </div>

        </motion.div>
      )
    }

  </AnimatePresence>

</div>

        </div>

      </div>

      {/* ========================= */}
      {/* MAIN LAYOUT */}
      {/* ========================= */}

      <div className="main-layout">

        {/* SIDEBAR */}

        <motion.div
          className="sidebar"
          initial={{
            x: -100,
            opacity: 0,
          }}
          animate={{
            x: 0,
            opacity: 1,
          }}
        >

          <div className="sidebar-menu">

            {[
              {
                id: "dashboard",
                icon: <FaHome />,
                label: "Dashboard",
              },
              {
                id: "resume",
                icon: <FaFileAlt />,
                label: "Resume Analyzer",
              },
              {
                id: "chat",
                icon: <FaRobot />,
                label: "AI Assistant",
              },
              {
                id: "interview",
                icon: <FaBriefcase />,
                label: "Interview Agent",
              },
              {
                id: "roadmap",
                icon: <FaBrain />,
                label: "Career Roadmap",
              },
              ...(isAdmin ? [
              {
               id: "admin-analytics",
               icon: <FaChartLine />,
               label: "Admin Analytics",
              },


              {
               id: "admin-users",
               icon: <FaUsers />,
               label: "User Management",
             },

           {
               id: "contacts",
               icon: <FaBell />,
              label: "Contact Messages",
            },
            ] : []),
            ].map((item) => (

              <motion.div
                key={item.id}
                whileHover={{
                  scale: 1.05,
                }}
                className={`sidebar-item ${
                  activePage === item.id
                    ? "active"
                    : ""
                }`}
                onClick={() => {
                  setActivePage(item.id);

                  if (item.id === "contacts") {
                    fetchContactMessages();
                  }
                }}
              >

                {item.icon}

                <span>
                  {item.label}
                </span>

              </motion.div>
            ))}

          </div>

          <div className="sidebar-bottom">

            <button
              className="sidebar-logout-btn"
              onClick={logout}
            >

              <FaSignOutAlt />
              Logout

            </button>

          </div>

        </motion.div>

        {/* CONTENT */}

        <div className="content-area">

          {/* WELCOME */}

          <motion.div
            className="welcome-banner"
            initial={{
              opacity: 0,
              y: -20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
          >

            <h1 className="welcome-title">

              Welcome Back,
              {" "}

              <span className="highlight-name">

                {
                  user?.username ||
                  "User"
                }

              </span>

              👋

            </h1>

          </motion.div>

          {/* ========================= */}
          {/* DASHBOARD */}
          {/* ========================= */}

          {
            activePage ===
            "dashboard" && (

              <>

                {/* STATS */}

                <div className="stats-grid">

                  <motion.div
                    className="stats-card"
                    whileHover={{
                      scale: 1.05,
                    }}
                  >

                    <div className="stats-icon">
                      <FaChartLine />
                    </div>

                    <h3>
                      Resume Score
                    </h3>

                    <h1>
                      {
                        result
                          ?.ai_analysis
                          ?.ats_score || 0
                      }
                      /10
                    </h1>

                    <p>
                      ATS Compatibility
                    </p>

                  </motion.div>

                  <motion.div
                    className="stats-card"
                    whileHover={{
                      scale: 1.05,
                    }}
                  >

                    <div className="stats-icon">
                      <FaRobot />
                    </div>

                    <h3>
                      AI Assistant
                    </h3>

                    <h1>
                      24/7
                    </h1>

                    <p>
                      Smart AI Support
                    </p>

                  </motion.div>

                  <motion.div
                    className="stats-card"
                    whileHover={{
                      scale: 1.05,
                    }}
                  >

                    <div className="stats-icon">
                      <FaMicrophone />
                    </div>

                    <h3>
                      Voice AI
                    </h3>

                    <h1>
                      {
                        listening
                          ? "ON"
                          : "OFF"
                      }
                    </h1>

                    <p>
                      Speech Recognition
                    </p>

                  </motion.div>

                  <motion.div
                    className="stats-card"
                    whileHover={{
                      scale: 1.05,
                    }}
                  >

                    <div className="stats-icon">
                      <FaFire />
                    </div>

                    <h3>
                      Resume Match
                    </h3>

                    <h1>
                      {Math.round(
                        (result
                          ?.ai_analysis
                          ?.ats_score || 0) *
                        10
                      )}
                      %
                    </h1>

                    <p>
                      Match Confidence
                    </p>

                  </motion.div>

                </div>

                {/* AI ANALYSIS UI */}

                {
                  result?.ai_analysis && (

                    <motion.div
                      className="ai-analysis-container"
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                    >

                      <div className="analysis-header">

                        <h2>
                          AI Resume Analysis
                        </h2>

                        <div className="analysis-score">

                          ATS Score :
                          {" "}

                          <span>
                            {
                              result
                                ?.ai_analysis
                                ?.ats_score
                            }
                            /10
                          </span>

                        </div>

                      </div>

                      <div className="analysis-panel-grid">

                        <div className="keyword-panel">

                          <h4>Matched Keywords</h4>

                          <div className="keyword-list">
                            {
                              keywordData.matched
                                .map((keyword, index) => (
                                  <span
                                    key={index}
                                    className="keyword-chip matched"
                                  >
                                    {keyword}
                                  </span>
                                ))
                            }
                          </div>

                          <h4>Missing Keywords</h4>

                          <div className="keyword-list">
                            {
                              keywordData.missing
                                .map((keyword, index) => (
                                  <span
                                    key={index}
                                    className="keyword-chip missing"
                                  >
                                    {keyword}
                                  </span>
                                ))
                            }
                          </div>

                        </div>

                        <div className="strength-panel">

                          <h4>Strength Meter</h4>

                          <div className="strength-meter-bar">
                            <div
                              className="strength-meter-fill"
                              style={{
                                width: `${computedStrengthValue}%`,
                              }}
                            />
                          </div>

                          <p>
                            {computedStrengthValue}% strong
                          </p>

                          <button
                            className="download-report-btn"
                            onClick={downloadPdfReport}
                          >
                            <FaDownload />
                            Download PDF Report
                          </button>

                        </div>

                      </div>

                      {/* SUMMARY */}

                      <div className="analysis-card">

                        <div className="analysis-card-title">

                          <FaBullseye />
                          Professional Summary

                        </div>

                        <p>
                          {
                            result
                              ?.ai_analysis
                              ?.professional_summary
                          }
                        </p>

                      </div>

                      {/* TECHNICAL SKILLS */}

                      <div className="analysis-card">

                        <div className="analysis-card-title">

                          <FaCode />
                          Technical Skills

                        </div>

                        <div className="skills-grid">

                          {
                            result
                              ?.ai_analysis
                              ?.technical_skills
                              ?.map(
                                (
                                  skill,
                                  index
                                ) => (

                                  <span
                                    key={index}
                                    className="skill-badge"
                                  >

                                    {skill}

                                  </span>
                                )
                              )
                          }

                        </div>

                      </div>

                      {/* STRENGTHS */}

                      <div className="analysis-card">

                        <div className="analysis-card-title">

                          <FaCheckCircle />
                          Strengths

                        </div>

                        <ul>

                          {
                            result
                              ?.ai_analysis
                              ?.strengths
                              ?.map(
                                (
                                  item,
                                  index
                                ) => (

                                  <li key={index}>
                                    {item}
                                  </li>
                                )
                              )
                          }

                        </ul>

                      </div>

                      {/* MISSING SKILLS */}

                      <div className="analysis-card">

                        <div className="analysis-card-title">

                          <FaTools />
                          Missing Skills

                        </div>

                        <div className="skills-grid">

                          {
                            result
                              ?.ai_analysis
                              ?.missing_skills
                              ?.map(
                                (
                                  skill,
                                  index
                                ) => (

                                  <span
                                    key={index}
                                    className="missing-skill-badge"
                                  >

                                    {skill}

                                  </span>
                                )
                              )
                          }

                        </div>

                      </div>

                      {/* IMPROVEMENTS */}

                      <div className="analysis-card">

                        <div className="analysis-card-title">

                          <FaLightbulb />
                          Improvement Suggestions

                        </div>

                        <ul>

                          {
                            result
                              ?.ai_analysis
                              ?.improvement_suggestions
                              ?.map(
                                (
                                  item,
                                  index
                                ) => (

                                  <li key={index}>
                                    {item}
                                  </li>
                                )
                              )
                          }

                        </ul>

                      </div>

                    </motion.div>
                  )
                }

                {/* DASHBOARD BOTTOM */}

                <div className="dashboard-bottom">

                  {/* TIMELINE */}

                  <motion.div
                    className="timeline-box"
                  >

                    <h2>
                      Activity Timeline
                    </h2>

                    {
                      timelineData.length === 0 ? (

                        <div className="empty-timeline">
                          No activity yet
                        </div>

                      ) : (

                        timelineData.map(
                          (
                            item,
                            index
                          ) => (

                            <div
                              className="timeline-item"
                              key={index}
                            >

                              <div className="timeline-left">

                                <span className="timeline-icon">
                                  {
                                    item.icon
                                  }
                                </span>

                                <span>
                                  {
                                    item.title
                                  }
                                </span>

                              </div>

                              <small>

                                {
                                  formatTimeAgo(
                                    item.createdAt
                                  )
                                }

                              </small>

                            </div>
                          )
                        )
                      )
                    }

                  </motion.div>

                  {/* GRAPH */}

                  <motion.div
                    className="analytics-box"
                  >

                    <h2>
                      AI Analytics
                    </h2>

                    <ResponsiveContainer
                      width="100%"
                      height={300}
                    >

                      <AreaChart
                        data={
                          analyticsData
                        }
                      >

                        <CartesianGrid
                          strokeDasharray="3 3"
                        />

                        <XAxis
                          dataKey="name"
                        />

                        <YAxis />

                        <Tooltip />

                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#8B5CF6"
                          fill="#8B5CF6"
                        />

                      </AreaChart>

                    </ResponsiveContainer>

                  </motion.div>

                </div>

              </>
            )
          }

          {/* ========================= */}
          {/* RESUME */}
          {/* ========================= */}

          {
            activePage ===
            "resume" && (

              <div className="upload-box">

                <h2>
                  Resume Analysis
                </h2>

                <input
                  type="file"
                  onChange={(e) =>
                    setFile(
                      e.target.files[0]
                    )
                  }
                />

                <textarea
                  placeholder="Paste Job Description..."
                  value={
                    jobDescription
                  }
                  onChange={(e) =>
                    setJobDescription(
                      e.target.value
                    )
                  }
                />

                <button
                  onClick={
                    uploadResume
                  }
                >

                  {
                    loading
                      ? "AI Working..."
                      : "Analyze Resume"
                  }

                </button>

              </div>
            )
          }

          {/* ========================= */}
          {/* CHAT */}
          {/* ========================= */}

          {
            activePage ===
            "chat" && (

              <div className="chat-container upload-box">

                <h2>
                  AI Assistant
                </h2>

                <div className="chat-box">

                  {
                    messages.map(
                      (
                        msg,
                        index
                      ) => (

                        <motion.div
                          key={index}
                          initial={{
                            opacity: 0,
                            y: 10,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          transition={{
                            duration: 0.3,
                          }}
                          className={`chat-message ${
                            msg.type === "user"
                              ? "user-message"
                              : "ai-message"
                          }`}
                        >

                          <p>
                            {msg.text}
                          </p>

                          <small className="chat-time">
                            {msg.time}
                          </small>

                        </motion.div>
                      )
                    )
                  }

                  {
                    isTyping && (

                      <motion.div
                        className="chat-message ai-message"
                        initial={{
                          opacity: 0,
                        }}
                        animate={{
                          opacity: 1,
                        }}
                      >

                        <p className="typing-text">
                          AI is thinking...
                        </p>

                      </motion.div>
                    )
                  }

                  <div ref={chatEndRef}></div>

                </div>

                <div className="chat-input-area">

                  <input
                    type="text"
                    placeholder="Ask AI..."
                    value={chatMessage}
                    onChange={(e) =>
                      setChatMessage(
                        e.target.value
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        askAI();
                      }
                    }}
                  />

                  <button
                    onClick={askAI}
                  >
                    Send
                  </button>

                </div>

              </div>
            )
          }

          {/* ========================= */}
          {/* INTERVIEW */}
          {/* ========================= */}

         {
  activePage ===
  "interview" && (

    <motion.div
      className="interview-container"
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
    >

      <div className="interview-header">

        <div>

          <h2 className="interview-title">
            AI Interview Agent
          </h2>

          <p className="interview-subtitle">
            Personalized interview preparation powered by AI
          </p>

        </div>

        <button
          className="generate-btn"
          onClick={
            generateQuestions
          }
        >

          Generate Questions

        </button>

      </div>

      {
        interviewQuestions && (

          <motion.div
            className="professional-interview-box"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
          >

            <div className="interview-top-bar">

              <div className="interview-status">
                AI Generated Questions
              </div>

              <div className="interview-badge">
                HR + Technical Round
              </div>

            </div>


<div className="question-list">
  <motion.div
    className="interview-markdown-content"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {interviewQuestions}
    </ReactMarkdown>
  </motion.div>
</div>

</motion.div>
)
}

</motion.div>
)
}

{/* ========================= */}
{/* ROADMAP */}
{/* ========================= */}

{
  activePage === "roadmap" && (

    <motion.div
      className="roadmap-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >

      <div className="roadmap-header">

        <div>

          <h2 className="roadmap-title">
            Career Roadmap
          </h2>

          <p className="roadmap-subtitle">
            Personalized career growth path based on your resume
          </p>

        </div>

        <button
          className="generate-btn"
          onClick={generateRoadmap}
        >
          Generate Roadmap
        </button>

      </div>

      {
        roadmap && (

          <motion.div
            className="professional-roadmap-box"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >

            <div className="roadmap-top-bar">

              <div className="roadmap-status">
                AI Career Path
              </div>

              <div className="roadmap-badge">
                Personalized
              </div>

            </div>

            <div className="roadmap-content">

              <motion.div
                className="roadmap-markdown-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {roadmap}
                </ReactMarkdown>
              </motion.div>

            </div>

          </motion.div>
        )
      }

    </motion.div>
  )
}

{/* ADMIN ANALYTICS */}

{activePage === "admin-analytics" && isAdmin && (
  <AdminAnalytics />
)}

{activePage === "admin-users" && isAdmin && (
  <AdminUsers />
)}

          {/* ========================= */}
          {/* CONTACT MESSAGES */}
          {/* ========================= */}

{activePage === "contacts" && isAdmin && (
  <div className="contact-admin-page">

    {/* Page Header */}
    <div className="contact-admin-header">
      <div>
        <h2>Contact Messages</h2>
        <p>
          Manage inquiries submitted through your public Contact page.
        </p>
      </div>

      <button
        className="contact-refresh-btn"
        onClick={fetchContactMessages}
        disabled={contactLoading}
      >
        {contactLoading ? "Refreshing..." : "↻ Refresh Messages"}
      </button>
    </div>

    {/* Error Message */}
    {contactError && (
      <div className="contact-error">
        {contactError}
      </div>
    )}

    {/* Loading and Empty States */}
    {contactLoading ? (
      <div className="contact-empty-state">
        Loading contact messages...
      </div>
    ) : contactMessages.length === 0 ? (
      <div className="contact-empty-state">
        <h3>No messages yet</h3>
        <p>
          Messages submitted through your Contact page will appear here.
        </p>
      </div>
    ) : (
      <>

        {/* Search and Filter */}
        <div className="contact-toolbar">

          <div className="contact-search-wrapper">
            <span className="contact-search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search by name, email or subject..."
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              className="contact-search-input"
            />
          </div>

          <select
            className="contact-filter-select"
            value={contactStatusFilter}
            onChange={(e) => setContactStatusFilter(e.target.value)}
          >
            <option value="All">All Messages</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        {/* Message Summary */}
        <div className="contact-summary">

          <div className="contact-summary-item">
            <span>Total Messages</span>
            <strong>{contactMessages.length}</strong>
          </div>

          <div className="contact-summary-item">
            <span>Showing</span>
            <strong>{filteredContactMessages.length}</strong>
          </div>

          <div className="contact-summary-item pending-summary">
            <span>Pending</span>
            <strong>{pendingContactCount}</strong>
          </div>

        </div>

        {/* Message Cards */}
        {filteredContactMessages.length > 0 ? (
          <div className="contact-message-list">

            {filteredContactMessages.map((item) => (

              <div
                key={item.id}
                className="contact-message-card"
              >

                {/* Card Header */}
                <div className="contact-card-header">

                  <div className="contact-card-title">
                    <h3>{item.subject}</h3>

                    <span className="contact-request-type">
                      {item.request_type}
                    </span>
                  </div>

                  <span
                    className={`contact-status-badge ${
                      item.status === "Pending"
                        ? "pending"
                        : item.status === "In Progress"
                        ? "in-progress"
                        : "resolved"
                    }`}
                  >
                    {item.status}
                  </span>

                </div>

                {/* Sender Details */}
                <div className="contact-sender-details">

                  <div className="contact-detail-item">
                    <span className="contact-detail-label">
                      From
                    </span>
                    <strong>{item.name}</strong>
                  </div>

                  <div className="contact-detail-item">
                    <span className="contact-detail-label">
                      Email
                    </span>
                    <a href={`mailto:${item.email}`}>
                      {item.email}
                    </a>
                  </div>

                  <div className="contact-detail-item">
                    <span className="contact-detail-label">
                      Received
                    </span>

                    <span>
                      {item.created_at
                        ? new Date(
                            item.created_at.endsWith("Z")
                              ? item.created_at
                              : `${item.created_at}Z`
                          ).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })
                        : "Unknown"}
                    </span>
                  </div>

                </div>

                {/* Message Body */}
                <div className="contact-message-body">

                  <span className="contact-detail-label">
                    Message
                  </span>

                  <p>{item.message}</p>

                </div>

                {/* Card Actions */}
                <div className="contact-card-actions">

                  <div className="contact-status-control">

                    <label htmlFor={`contact-status-${item.id}`}>
                      Update Status
                    </label>

                    <select
                      id={`contact-status-${item.id}`}
                      className="contact-action-select"
                      value={item.status}
                      onChange={(e) =>
                        updateContactStatus(
                          item.id,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                  </div>

                  <button
                    className="contact-delete-btn"
                    onClick={() =>
                      deleteContactMessage(item.id)
                    }
                  >
                    Delete Message
                  </button>

                </div>

              </div>

            ))}

          </div>
        ) : (
          <div className="contact-empty-state">
            <h3>No matching messages</h3>
            <p>
              Try changing your search or selecting a different status.
            </p>
          </div>
        )}

      </>
    )}

  </div>
)}

        </div>

      </div>

      <FloatingAssistant />

    </div>
  );
}

export default Dashboard;
