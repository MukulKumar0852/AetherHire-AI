
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "../App.css";

function Register() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registerUser = async (e) => {

    e.preventDefault();

    if (!username || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {

      const response = await axios.post(
        `${API_BASE_URL}/register`,
        {
          username,
          email,
          password
        }
      );

      alert(
        response.data.message ||
        "Registration Successful"
      );

      navigate("/login", { replace: true });

    } catch (error) {

      console.log(error);

      alert(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        "Registration Failed"
      );
    }
  };

  return (

    <div className="auth-container">

      <form
        onSubmit={registerUser}
        className="auth-card"
      >

        <h1 className="auth-title">
          Create Account
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#64748b",
            marginBottom: "20px"
          }}
        >
          Join AetherHire AI
        </p>

        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
          className="auth-input"
          autoComplete="username"
        />

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="auth-input"
          autoComplete="email"
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="auth-input"
          autoComplete="new-password"
        />

        <button
          type="submit"
          className="auth-button"
        >
          Register
        </button>

        <p className="auth-footer">

          Already have an account?

          <Link to="/login" className="auth-link">
            {" "}Login
          </Link>

        </p>

      </form>

    </div>
  );
}

export default Register;
