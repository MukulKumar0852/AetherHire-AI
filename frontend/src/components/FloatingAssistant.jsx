
import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

import {
  FaRobot,
  FaTimes,
  FaPaperPlane,
  FaMicrophone,
  FaUserCircle,
  FaVolumeUp,
  FaTrash,
} from "react-icons/fa";

import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

import API_BASE_URL from "../config/api";

function FloatingAssistant() {

  // =========================
  // STATES
  // =========================

  const [isOpen, setIsOpen] = useState(false);

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      type: "ai",
      text: "Hi ðŸ‘‹ I'm AetherHire AI. Ask me anything about career, resume, interview or roadmap.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  // =========================
  // VOICE
  // =========================

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // =========================
  // AUTO FILL TRANSCRIPT
  // =========================

  useEffect(() => {

    if (transcript) {
      setMessage(transcript);
    }

  }, [transcript]);

  // =========================
  // ASK AI
  // =========================

  const askAI = async () => {

    if (!message.trim()) return;

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to use AI Assistant.");
      return;
    }

    // Add User Message

    const userMessage = {
      type: "user",
      text: message,
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    const currentMessage = message;

    setMessage("");

    resetTranscript();

    try {

      setLoading(true);

      const res = await axios.post(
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

      const aiMessage = {
        type: "ai",
        text: res.data.response,
      };

      setMessages((prev) => [
        ...prev,
        aiMessage,
      ]);

      // =========================
      // AI Voice Response
      // =========================

      const speech = new SpeechSynthesisUtterance(
        res.data.response
      );

      speech.rate = 1;
      speech.pitch = 1;

      window.speechSynthesis.speak(speech);

    } catch (error) {

      console.log(error);

      alert("AI Failed");

    } finally {

      setLoading(false);
    }
  };

  // =========================
  // ENTER KEY SEND
  // =========================

  const handleKeyDown = (e) => {

    if (e.key === "Enter") {
      askAI();
    }
  };

  // =========================
  // VOICE START
  // =========================

  const startVoice = () => {

    SpeechRecognition.startListening({
      continuous: true,
    });
  };

  // =========================
  // VOICE STOP
  // =========================

  const stopVoice = () => {

    SpeechRecognition.stopListening();
  };

  // =========================
  // CLEAR CHAT
  // =========================

  const clearChat = () => {

    setMessages([
      {
        type: "ai",
        text: "Chat cleared âœ¨ Ask me something new.",
      },
    ]);
  };

  // =========================
  // SPEAK LAST AI MESSAGE
  // =========================

  const speakLastMessage = () => {

    const aiMessages = messages.filter(
      (msg) => msg.type === "ai"
    );

    const lastAI =
      aiMessages[aiMessages.length - 1];

    if (lastAI) {

      const speech = new SpeechSynthesisUtterance(
        lastAI.text
      );

      window.speechSynthesis.speak(speech);
    }
  };

  // =========================
  // BROWSER SUPPORT
  // =========================

  if (!browserSupportsSpeechRecognition) {
    return null;
  }

  // =========================
  // UI
  // =========================

  return (

    <>

      {/* FLOATING BUTTON */}

      <motion.div
        className="floating-ai-btn"
        whileHover={{
          scale: 1.1,
        }}
        whileTap={{
          scale: 0.9,
        }}
        onClick={() => setIsOpen(!isOpen)}
      >

        {
          isOpen
            ? <FaTimes />
            : <FaRobot />
        }

      </motion.div>

      {/* CHAT BOX */}

      <AnimatePresence>

        {
          isOpen && (

            <motion.div
              className="floating-chat-box"
              initial={{
                opacity: 0,
                y: 80,
                scale: 0.9,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 80,
                scale: 0.9,
              }}
              transition={{
                duration: 0.3,
              }}
            >

              {/* HEADER */}

              <div className="floating-header">

                <div className="assistant-info">

                  <div className="assistant-icon">
                    <FaRobot />
                  </div>

                  <h3>
                    AetherHire AI
                  </h3>

                  <span>
                    {
                      listening
                        ? "ðŸŽ¤ Listening..."
                        : "ðŸŸ¢ Online"
                    }
                  </span>

                </div>

                <div className="header-actions">

                  <button
                    onClick={speakLastMessage}
                  >
                    <FaVolumeUp />
                  </button>

                  <button
                    onClick={clearChat}
                  >
                    <FaTrash />
                  </button>

                </div>

              </div>

              {/* CHAT BODY */}

              <div className="floating-chat-body">

                {
                  messages.map((msg, index) => (

                    <motion.div
                      key={index}
                      className={`chat-message ${
                        msg.type === "user"
                          ? "user-msg"
                          : "ai-msg"
                      }`}
                      initial={{
                        opacity: 0,
                        y: 10,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                    >

                      <div className="chat-avatar">

                        {
                          msg.type === "user"
                            ? <FaUserCircle />
                            : <FaRobot />
                        }

                      </div>

                      <div className="chat-bubble">
                        {msg.text}
                      </div>

                    </motion.div>

                  ))
                }

                {
                  loading && (

                    <motion.div
                      className="typing-loader"
                      initial={{
                        opacity: 0,
                      }}
                      animate={{
                        opacity: 1,
                      }}
                    >

                      <span></span>
                      <span></span>
                      <span></span>

                    </motion.div>
                  )
                }

              </div>

              {/* INPUT AREA */}

              <div className="floating-input-area">

                <input
                  type="text"
                  placeholder="Ask AI anything..."
                  value={message}
                  onChange={(e) =>
                    setMessage(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                />

                {/* SEND */}

                <button
                  className="send-btn"
                  onClick={askAI}
                >
                  <FaPaperPlane />
                </button>

                {/* MIC */}

                {
                  listening ? (

                    <button
                      className="mic-btn stop"
                      onClick={stopVoice}
                    >
                      â¹
                    </button>

                  ) : (

                    <button
                      className="mic-btn"
                      onClick={startVoice}
                    >
                      <FaMicrophone />
                    </button>

                  )
                }

              </div>

            </motion.div>
          )
        }

      </AnimatePresence>

    </>
  );
}

export default FloatingAssistant;
