
import React from "react";

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) => {

  // Status color mapping
  const statusColors = {
    booked: "blue",
    "checked-in": "teal",
    "in-consultation": "orange",
    completed: "green",
    cancelled: "grey"
  };

  // Format date as DD/MM/YYYY
  const formatDate = (dateValue) => {
    const d = new Date(dateValue);

    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    const year = d.getUTCFullYear();

    return `${day}/${month}/${year}`;
  };

  return (
    <div className="appointment-card">

      <h3>Appointment Details</h3>

      <p>
        <strong>Appointment No:</strong> {appointmentNo}
      </p>

      <p>
        <strong>Doctor:</strong> {doctorName}
      </p>

      <p>
        <strong>Date:</strong> {formatDate(date)}
      </p>

      <p>
        <strong>Time Slot:</strong> {timeSlot}
      </p>

      <p>
        <strong>Visit Type:</strong> {visitType}
      </p>

      <p>
        <strong>Fee:</strong> ₹{fee}
      </p>

      <p>
        <strong>Status:</strong>{" "}
        <span
          className="status-badge"
          style={{
            backgroundColor: statusColors[status] || "grey"
          }}
        >
          {status}
        </span>
      </p>

      {visitType === "video" && (
        <span className="video-tag">
          VIDEO
        </span>
      )}

      {status === "booked" && (
        <button
          className="cancel-btn"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}

    </div>
  );
};

export default AppointmentCard;
