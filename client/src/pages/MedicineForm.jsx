
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MedicineForm from "../components/MedicineForm";
import "./MedicineForm.css";

function AddMedicine() {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddMedicine = async (medicineData) => {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/medicines",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(medicineData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Medicine could not be added"
        );
      }

      setSuccess("Medicine added successfully!");

      navigate("/dashboard");

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <p style={{ color: "red", textAlign: "center" }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ color: "green", textAlign: "center" }}>
          {success}
        </p>
      )}

      <MedicineForm
        onSubmit={handleAddMedicine}
        buttonText={loading ? "Saving..." : "Save Medicine"}
      />
    </div>
  );
}

export default AddMedicine;
