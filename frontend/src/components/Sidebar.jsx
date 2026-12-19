function Sidebar() {

  return (
    <div style={styles.sidebar}>

      <h3 style={{ marginBottom: "20px" }}>
        Menu
      </h3>

      <div style={styles.item}>🏠 Dashboard</div>
      <div style={styles.item}>📊 Analytics</div>
      <div style={styles.item}>🤖 AI Tools</div>
      <div style={styles.item}>📁 Projects</div>
      <div style={styles.item}>⚙️ Settings</div>

    </div>
  );
}

const styles = {
  sidebar: {
    width: "220px",
    height: "100vh",
    position: "fixed",
    left: 0,
    top: 0,
    background: "#111827",
    color: "white",
    padding: "20px",
  },

  item: {
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "6px",
    cursor: "pointer",
    background: "#1f2937",
  },
};

export default Sidebar;