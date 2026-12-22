function MedicineCard({ medicine }) {
  return (
    <div className="medicine-card">
      <h3>{medicine.name}</h3>

      <p>Dosage: {medicine.dosage}</p>
      <p>Date: {medicine.date}</p>
      <p>Time: {medicine.time}</p>
      <p>Status: {medicine.status}</p>
      <p>Notes: {medicine.notes}</p>

      <button>Mark as Taken</button>
      <button>Edit</button>
      <button>Delete</button>
    </div>
  );
}

export default MedicineCard;