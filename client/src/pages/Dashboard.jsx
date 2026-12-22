import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const API_URL = "http://localhost:5000/api/medicines";

function Dashboard() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const token = localStorage.getItem("token");

  const fetchMedicines = useCallback(async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to fetch medicines");
        return;
      }

      setMedicines(
        Array.isArray(data) ? data : data.medicines || []
      );

      setMessage("");
    } catch {
      setMessage("Server connection failed");
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchMedicines();
  }, [token, navigate, fetchMedicines]);

  const today = (() => {
    const date = new Date();

    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(
      2,
      "0"
    )}`;
  })();

  const getStatus = (medicine) => {
    if (medicine.status === "Taken") return "Taken";

    if (!medicine.date || !medicine.time) return "Upcoming";

    const scheduled = new Date(
      `${medicine.date}T${medicine.time}`
    );

    if (Number.isNaN(scheduled.getTime())) return "Upcoming";

    const now = new Date();

    if (scheduled < now) return "Missed";

    if (scheduled.getTime() - now.getTime() <= 30 * 60 * 1000) {
      return "Due Now";
    }

    return "Upcoming";
  };

  const markAsTaken = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: "Taken",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        fetchMedicines();
      } else {
        setMessage(data.message || "Could not update status");
      }
    } catch {
      setMessage("Server connection failed");
    }
  };

  const deleteMedicine = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        fetchMedicines();
      } else {
        setMessage(data.message || "Could not delete medicine");
      }
    } catch {
      setMessage("Server connection failed");
    }
  };

  const todaysMedicines = medicines
    .filter((medicine) => medicine.date === today)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const upcomingCount = todaysMedicines.filter(
    (m) => getStatus(m) === "Upcoming"
  ).length;

  const dueCount = todaysMedicines.filter(
    (m) => getStatus(m) === "Due Now"
  ).length;

  const missedCount = todaysMedicines.filter(
    (m) => getStatus(m) === "Missed"
  ).length;

  const takenCount = todaysMedicines.filter(
    (m) => getStatus(m) === "Taken"
  ).length;

  const progress = todaysMedicines.length
    ? Math.round(
        (takenCount / todaysMedicines.length) * 100
      )
    : 0;

  const filteredMedicines = todaysMedicines.filter((medicine) => {
    const matchesSearch = (medicine.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (filter === "All" || getStatus(medicine) === filter)
    );
  });

  const dateLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="med-dashboard">

      {/* Sidebar */}

      <aside className="med-sidebar">

        <div className="med-brand">
          <span className="brand-pill">💊</span>
          <span>MediTrack</span>
        </div>

        <div className="sidebar-caption">MENU</div>

        <button
          className="side-link active"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <span className="side-icon">▦</span>
          Dashboard
        </button>

        <button
          className="side-link"
          onClick={() => navigate("/add-medicine")}
        >
          <span className="side-icon">＋</span>
          Add Medicine
        </button>

        <button
          className="side-link"
          onClick={() =>
            document
              .getElementById("today-schedule")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <span className="side-icon">◷</span>
          Schedule
        </button>

        <div className="sidebar-bottom">

          <div className="sidebar-help">
            <div className="help-icon">✚</div>

            <strong>Stay on track</strong>

            <p>
              Your daily routine, made simple.
              Keep your schedule organized.
            </p>
          </div>

          <button
            className="side-link logout-link"
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
          >
            <span className="side-icon">↪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* Main Dashboard */}

      <main className="med-main">

        <header className="med-topbar">

          <div>
            <span className="eyebrow">
              YOUR PERSONAL HEALTH COMPANION
            </span>

            <h1>
              Medicine Dashboard 💊
            </h1>

            <p>
              Keep your routine organized, one dose at a time.
            </p>
          </div>

          <div className="topbar-right">

            <div className="date-chip">
              ▣ &nbsp; {dateLabel}
            </div>

            <button
              className="primary-btn"
              onClick={() => navigate("/add-medicine")}
            >
              ＋ Add Medicine
            </button>

          </div>

        </header>

        {message && (
          <div className="med-alert">
            {message}
          </div>
        )}

        {/* Statistics */}

        <section className="med-stats">

          <div className="med-stat stat-upcoming">
            <div className="stat-symbol">◷</div>
            <div>
              <span>UPCOMING</span>
              <strong>{upcomingCount}</strong>
              <small>Scheduled doses</small>
            </div>
          </div>

          <div className="med-stat stat-due">
            <div className="stat-symbol">◉</div>
            <div>
              <span>DUE NOW</span>
              <strong>{dueCount}</strong>
              <small>Check your schedule</small>
            </div>
          </div>

          <div className="med-stat stat-missed">
            <div className="stat-symbol">⚠</div>
            <div>
              <span>MISSED</span>
              <strong>{missedCount}</strong>
              <small>Past scheduled time</small>
            </div>
          </div>

          <div className="med-stat stat-taken">
            <div className="stat-symbol">✓</div>
            <div>
              <span>TAKEN</span>
              <strong>{takenCount}</strong>
              <small>Marked completed</small>
            </div>
          </div>

        </section>

        {/* Progress */}

        <section className="med-content-grid">

          <div className="progress-panel">

            <div className="panel-heading">

              <div>
                <span className="eyebrow">DAILY TRACKER</span>
                <h2>Daily Progress</h2>
              </div>

              <span className="progress-pill">
                {progress}% done
              </span>

            </div>

            <div className="progress-number">
              {takenCount}
              <span> / {todaysMedicines.length} doses</span>
            </div>

            <div className="med-progress-track">
              <div
                className="med-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="progress-note">
              Keep your schedule updated and mark each dose when taken.
            </p>

            <div className="progress-footer">
              <span>Today's completion</span>
              <strong>{progress}%</strong>
            </div>

          </div>

          <div className="routine-panel">

            <div className="routine-icon">💊</div>

            <span className="eyebrow">A HEALTHY HABIT</span>

            <h2>
              Small steps.
              <br />
              Better routine.
            </h2>

            <p>
              Use your medicine schedule to stay organized
              and keep track of your daily doses.
            </p>

            <button
              onClick={() => navigate("/add-medicine")}
            >
              Plan a dose →
            </button>

          </div>

        </section>

        {/* Medicine Schedule */}

        <section className="schedule-panel" id="today-schedule">

          <div className="schedule-heading">

            <div>
              <span className="eyebrow">YOUR DAILY ROUTINE</span>

              <h2>Today's Medicine Schedule</h2>

              <p>
                Your doses, organized by scheduled time.
              </p>
            </div>

            <span className="total-pill">
              {todaysMedicines.length} doses today
            </span>

          </div>

          {/* Search and Filter */}

          <div className="med-toolbar">

            <label className="med-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search medicine name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Due Now">Due Now</option>
              <option value="Missed">Missed</option>
              <option value="Taken">Taken</option>
            </select>

          </div>

          {/* Empty State */}

          {filteredMedicines.length === 0 ? (

            <div className="med-empty">

              <div className="empty-pill">💊</div>

              <h3>
                {todaysMedicines.length === 0
                  ? "No medicines scheduled today"
                  : "No medicines found"}
              </h3>

              <p>
                Add a medicine with today's date to see it
                in your daily schedule.
              </p>

              <button
                className="primary-btn"
                onClick={() => navigate("/add-medicine")}
              >
                ＋ Add Medicine
              </button>

            </div>

          ) : (

            <div className="med-list">

              {filteredMedicines.map((medicine) => {

                const status = getStatus(medicine);

                const statusClass = status
                  .toLowerCase()
                  .replace(" ", "-");

                return (

                  <article
                    className="med-item"
                    key={medicine._id}
                  >

                    <div className="dose-time">
                      <strong>{medicine.time}</strong>
                      <span>{medicine.date}</span>
                    </div>

                    <div className="dose-icon">
                      💊
                    </div>

                    <div className="dose-info">
                      <h3>{medicine.name}</h3>
                      <p>{medicine.dosage}</p>

                      <div className="dose-note">
                        {medicine.notes || "No additional notes"}
                      </div>
                    </div>

                    <div className="dose-right">

                      <span className={`med-status ${statusClass}`}>
                        {status}
                      </span>

                      <div className="dose-actions">

                        {status !== "Taken" && (
                          <button
                            className="action-taken"
                            onClick={() => markAsTaken(medicine._id)}
                          >
                            ✓ Taken
                          </button>
                        )}

                        <button
                          className="action-edit"
                          onClick={() =>
                            navigate(`/edit-medicine/${medicine._id}`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="action-delete"
                          onClick={() => deleteMedicine(medicine._id)}
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </article>

                );

              })}

            </div>

          )}

        </section>

        <footer className="med-footer">
          MediTrack • Your schedule, simply organized.
        </footer>

      </main>

    </div>
  );
}

export default Dashboard;