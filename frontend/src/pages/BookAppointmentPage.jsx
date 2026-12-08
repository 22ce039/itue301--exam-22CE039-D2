
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const BookAppointmentPage = () => {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Load doctors from backend
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/v1/doctors`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load doctors");
        }

        setDoctors(data.doctors || []);
      } catch (error) {
        setMessage(error.message);
      }
    };

    fetchDoctors();
  }, []);

  // Find selected doctor
  const selectedDoctor = doctors.find(
    (d) => d._id === doctor
  );

  // Calculate fee during rendering
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  // Book appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            doctorId: doctor,
            date,
            timeSlot,
            visitType
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage(
        `Appointment booked successfully! Appointment No: ${
          data.appointment?.appointmentNo || "Confirmed"
        }`
      );

      setDoctor("");
      setDate("");
      setTimeSlot("");
      setVisitType("in-person");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <form
        className="form-card"
        onSubmit={handleSubmit}
      >
        <h2>Book Appointment</h2>

        <label>Select Doctor</label>

        <select
          value={doctor}
          onChange={(e) => setDoctor(e.target.value)}
          required
        >
          <option value="">Choose Doctor</option>

          {doctors.map((d) => (
            <option
              key={d._id}
              value={d._id}
              disabled={d.isAvailable === false}
            >
              {d.name} - {d.specialization}
              {d.isAvailable === false ? " (Unavailable)" : ""}
            </option>
          ))}
        </select>

        <label>Select Date</label>

        <input
          type="date"
          value={date}
          min={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Select Time Slot</label>

        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          <option value="">Choose Time</option>

          {timeSlots.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>

        <label>Visit Type</label>

        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In Person</option>
          <option value="video">Video</option>
        </select>

        <h3 className="payable">
          Payable Fee: ₹{payableFee}
        </h3>

        {message && (
          <p className="message">{message}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Book Appointment"}
        </button>

      </form>
    </div>
  );
};

export default BookAppointmentPage;
