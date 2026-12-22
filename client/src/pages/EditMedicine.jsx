
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/medicines",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Failed to load medicine");
          return;
        }

        const medicine = data.find((item) => item._id === id);

        if (!medicine) {
          setMessage("Medicine not found");
          return;
        }

        setName(medicine.name);
        setDosage(medicine.dosage);
        setDate(medicine.date);
        setTime(medicine.time);
        setNotes(medicine.notes || "");
      } catch (error) {
        setMessage("Server connection failed");
      } finally {
        setFetching(false);
      }
    };

    fetchMedicine();
  }, [id, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/medicines/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            dosage,
            date,
            time,
            notes,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Update failed");
        return;
      }

      navigate("/dashboard");
    } catch (error) {
      setMessage("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="medicine-form-page">
        <div className="empty-state">
          <h2>Loading Medicine Details...</h2>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="medicine-form-page">

      <div className="medicine-form-heading">
        <div className="form-icon">✏️</div>

        <h1>Edit Medicine</h1>

        <p>
          Update your medicine details and schedule.
        </p>
      </div>

      <form className="medicine-form" onSubmit={handleSubmit}>

        <div className="form-section-title">
          💊 Update Medicine Information
        </div>

        <label>Medicine Name</label>

        <input
          type="text"
          placeholder="Enter medicine name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Dosage</label>

        <input
          type="text"
          placeholder="Example: 1 Tablet / 500mg"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          required
        />

        <div className="form-row">

          <div>
            <label>Medicine Date</label>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Medicine Time</label>

            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

        </div>

        <label>Additional Notes</label>

        <textarea
          placeholder="Add special instructions..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows="4"
        />

        <div className="form-tip">
          📝 Review all details before updating your medicine.
        </div>

        <button
          type="submit"
          className="save-medicine-btn"
          disabled={loading}
        >
          {loading ? "Updating Medicine..." : "✓ Update Medicine"}
        </button>

        <button
          type="button"
          className="cancel-medicine-btn"
          onClick={() => navigate("/dashboard")}
        >
          Cancel & Return
        </button>

      </form>

      {message && (
        <div className="message-box">
          {message}
        </div>
      )}

    </div>
  );
}

export default EditMedicine;
