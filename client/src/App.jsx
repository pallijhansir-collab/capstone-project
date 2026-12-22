
import { useState, useEffect } from "react";
import { request } from "./api";
import "./style.css";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const emptyMedicine = {
    name: "",
    dosage: "",
    time: "",
    frequency: "Daily",
    startDate: "",
    endDate: ""
  };

  const [medicine, setMedicine] = useState(emptyMedicine);

  async function submitAuth(e) {
    e.preventDefault();

    try {
      if (page === "register") {
        await request("/auth/register", "POST", {
          name,
          email,
          password
        });

        setMessage("Registration successful. Please login.");
        setPage("login");
      } else {
        const data = await request("/auth/login", "POST", {
          email,
          password
        });

        localStorage.setItem("token", data.token);
        setToken(data.token);
        setMessage("Login successful");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadMedicines() {
    try {
      const data = await request("/medicines");
      setMedicines(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (token) loadMedicines();
  }, [token]);

  async function saveMedicine(e) {
    e.preventDefault();

    try {
      if (editingId) {
        await request(`/medicines/${editingId}`, "PUT", medicine);
        setMessage("Medicine updated successfully");
      } else {
        await request("/medicines", "POST", medicine);
        setMessage("Medicine added successfully");
      }

      setEditingId(null);
      setShowForm(false);
      setMedicine(emptyMedicine);
      await loadMedicines();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function editMedicine(m) {
    setEditingId(m._id);
    setShowForm(true);

    setMedicine({
      name: m.name || "",
      dosage: m.dosage || "",
      time: m.time || "",
      frequency: m.frequency || "Daily",
      startDate: m.startDate ? String(m.startDate).slice(0, 10) : "",
      endDate: m.endDate ? String(m.endDate).slice(0, 10) : ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setShowForm(false);
    setMedicine(emptyMedicine);
  }

  async function markTaken(id) {
    try {
      await request(`/medicines/${id}/taken`, "PATCH");
      setMessage("Medicine marked as taken");
      await loadMedicines();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function resetTaken(id) {
    try {
      await request(`/medicines/${id}/reset`, "PATCH");
      setMessage("Medicine status reset");
      await loadMedicines();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteMedicine(id) {
    if (!window.confirm("Are you sure you want to delete this medicine?")) {
      return;
    }

    try {
      await request(`/medicines/${id}`, "DELETE");
      setMessage("Medicine deleted successfully");
      await loadMedicines();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function getStatus(m) {
    if (m.taken) return "Taken";

    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    const start = String(m.startDate).slice(0, 10);
    const end = String(m.endDate).slice(0, 10);

    if (today < start || today > end) return "Pending";

    const currentTime = now.toTimeString().slice(0, 5);

    if (m.time && currentTime > m.time) return "Missed";

    return "Pending";
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setMedicines([]);
    setEditingId(null);
    setMessage("");
  }

  if (!token) {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={submitAuth}>
          <div className="auth-logo">💊</div>
          <h1>MedCare</h1>
          <p>Your personal medicine companion</p>

          {page === "register" && (
            <input
              placeholder="Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button className="auth-submit" type="submit">
            {page === "login" ? "Login to Dashboard" : "Create Account"}
          </button>

          <div className="message">{message}</div>

          <span
            className="auth-switch"
            onClick={() => {
              setPage(page === "login" ? "register" : "login");
              setMessage("");
            }}
          >
            {page === "login"
              ? "New user? Create an account"
              : "Already registered? Login"}
          </span>
        </form>
      </div>
    );
  }

  const completed = medicines.filter(m => m.taken).length;
  const missed = medicines.filter(m => getStatus(m) === "Missed").length;
  const pending = medicines.filter(m => getStatus(m) === "Pending").length;

  const filteredMedicines = medicines.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="logo">💊 MedCare</div>

        <h3>MENU</h3>

        <button className="active" onClick={() => window.scrollTo(0, 0)}>
          ◈ Dashboard
        </button>

        <button onClick={() => document.getElementById("medicine-list")?.scrollIntoView({ behavior: "smooth" })}>
          ♧ My Medicines
        </button>

        <button onClick={() => {
          setEditingId(null);
          setMedicine(emptyMedicine);
          setShowForm(true);
          document.getElementById("medicine-form")?.scrollIntoView({ behavior: "smooth" });
        }}>
          ＋ Add Medicine
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-help">Stay healthy.<br />Take care of yourself 💚</div>
          <button className="logout-btn" onClick={logout}>↪ Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>My Dashboard</h1>
            <p>Manage your medicines and daily health routine.</p>
          </div>

          <div className="user-profile">
            <div className="avatar">💚</div>
            <div>
              <strong>Welcome Back!</strong>
              <p>Stay healthy today</p>
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <h2>Your health matters every day.</h2>
            <p>Keep track of your medication and never miss a dose.</p>
          </div>
          <div className="banner-icon">💊</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">💊</div>
            <p>Total Medicines</p>
            <h2>{medicines.length}</h2>
            <span>In your schedule</span>
          </div>

          <div className="stat-card taken">
            <div className="stat-icon">✓</div>
            <p>Completed</p>
            <h2>{completed}</h2>
            <span>Marked as taken</span>
          </div>

          <div className="stat-card pending">
            <div className="stat-icon">◷</div>
            <p>Pending</p>
            <h2>{pending}</h2>
            <span>Waiting for dose</span>
          </div>

          <div className="stat-card missed">
            <div className="stat-icon">!</div>
            <p>Missed</p>
            <h2>{missed}</h2>
            <span>Past scheduled time</span>
          </div>
        </section>

        <section className="medicine-section" id="medicine-form">
          <div className="section-header">
            <div>
              <h2>{editingId ? "Update Medicine" : "Medicine Schedule"}</h2>
              <p>Organize your medication routine.</p>
            </div>

            <button className="add-btn" onClick={() => {
              setEditingId(null);
              setMedicine(emptyMedicine);
              setShowForm(!showForm);
            }}>
              {showForm ? "✕ Close Form" : "＋ Add Medicine"}
            </button>
          </div>

          {showForm && (
            <form className="medicine-form" onSubmit={saveMedicine}>
              <h3>{editingId ? "Edit Medicine Details" : "New Medicine"}</h3>

              <div className="form-grid">
                <label>
                  Medicine Name
                  <input
                    placeholder="e.g. Paracetamol"
                    value={medicine.name}
                    onChange={e => setMedicine({ ...medicine, name: e.target.value })}
                    required
                  />
                </label>

                <label>
                  Dosage
                  <input
                    placeholder="e.g. 1 tablet / 500mg"
                    value={medicine.dosage}
                    onChange={e => setMedicine({ ...medicine, dosage: e.target.value })}
                    required
                  />
                </label>

                <label>
                  Reminder Time
                  <input
                    type="time"
                    value={medicine.time}
                    onChange={e => setMedicine({ ...medicine, time: e.target.value })}
                    required
                  />
                </label>

                <label>
                  Frequency
                  <select
                    value={medicine.frequency}
                    onChange={e => setMedicine({ ...medicine, frequency: e.target.value })}
                  >
                    <option>Daily</option>
                    <option>Twice Daily</option>
                    <option>Weekly</option>
                  </select>
                </label>

                <label>
                  Start Date
                  <input
                    type="date"
                    value={medicine.startDate}
                    onChange={e => setMedicine({ ...medicine, startDate: e.target.value })}
                    required
                  />
                </label>

                <label>
                  End Date
                  <input
                    type="date"
                    value={medicine.endDate}
                    onChange={e => setMedicine({ ...medicine, endDate: e.target.value })}
                    min={medicine.startDate}
                    required
                  />
                </label>
              </div>

              <div className="form-actions">
                <button className="add-btn" type="submit">
                  {editingId ? "Save Changes" : "Save Medicine"}
                </button>

                <button className="cancel-btn" type="button" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="medicine-section" id="medicine-list">
          <div className="section-header">
            <div>
              <h2>My Medicines</h2>
              <p>Your saved medication list.</p>
            </div>
          </div>

          <input
            className="search-box"
            placeholder="🔍 Search medicine by name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="medicine-grid">
            {filteredMedicines.map(m => {
              const status = getStatus(m);

              return (
                <div className="medicine-card" key={m._id}>
                  <div className="medicine-card-top">
                    <div className="medicine-symbol">💊</div>
                    <span className={`status ${status.toLowerCase()}`}>
                      {status}
                    </span>
                  </div>

                  <h3>{m.name}</h3>
                  <p className="dosage-text">{m.dosage}</p>

                  <div className="medicine-details">
                    <p>◷ <strong>Time:</strong> {m.time}</p>
                    <p>↻ <strong>Frequency:</strong> {m.frequency}</p>
                    <p>▣ <strong>Start:</strong> {String(m.startDate).slice(0, 10)}</p>
                    <p>▣ <strong>End:</strong> {String(m.endDate).slice(0, 10)}</p>
                  </div>

                  <div className="card-actions">
                    <button className="edit-btn" onClick={() => editMedicine(m)}>
                      Edit
                    </button>

                    {!m.taken ? (
                      <button className="taken-btn" onClick={() => markTaken(m._id)}>
                        ✓ Mark Taken
                      </button>
                    ) : (
                      <button className="reset-btn" onClick={() => resetTaken(m._id)}>
                        ↻ Reset
                      </button>
                    )}

                    <button className="delete-btn" onClick={() => deleteMedicine(m._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredMedicines.length === 0 && (
            <div className="empty-state">
              <div>💊</div>
              <h3>No medicines found</h3>
              <p>Add a medicine or try a different search.</p>
            </div>
          )}
        </section>

        {message && <div className="toast-message">{message}</div>}

        <footer className="dashboard-footer">
          MedCare Medicine Reminder · Take care of your health 💚
        </footer>
      </main>
    </div>
  );
}
