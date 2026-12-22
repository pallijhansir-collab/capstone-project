export function startMedicineReminder(medicines) {
  const checkMedicines = () => {
    const now = new Date();

    medicines.forEach((medicine) => {
      const medicineTime = new Date(medicine.time);

      if (
        medicineTime.getHours() === now.getHours() &&
        medicineTime.getMinutes() === now.getMinutes()
      ) {
        const audio = new Audio("/notification.mp3");
        audio.play().catch(() => {});

        alert(`💊 Time to take your medicine: ${medicine.name}`);
      }
    });
  };

  setInterval(checkMedicines, 60000);
}