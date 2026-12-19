import { getUser, logout } from "../utils/auth";

function Navbar() {

  const user = getUser();

  return (
    <div style={styles.navbar}>

      {/* Left */}
      <div style={styles.logo}>
        AetherHire AI
      </div>

      {/* Center */}
      <div style={styles.center}>
        Dashboard
      </div>

      {/* Right */}
      <div style={styles.right}>

        <span style={styles.user}>
          👤 {user?.username || "User"}
        </span>

        <button
          onClick={logout}
          style={styles.button}
        >
          Logout
        </button>

      </div>

    </div>
  );
}

const styles = {
  navbar: {
    position: "sticky",
    top: 0,
    zIndex: 1000,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 20px",
    background: "#0f172a",
    color: "white",
  },

  logo: {
    fontWeight: "bold",
    fontSize: "18px",
  },

  center: {
    opacity: 0.8,
  },

  right: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
  },

  user: {
    fontSize: "14px",
  },

  button: {
    padding: "6px 12px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default Navbar;