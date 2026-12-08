
import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [visitFilter, setVisitFilter] = useState("all");

  const token = localStorage.getItem("token");

  // Fetch appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login to view your appointments.");
      }

      const response = await fetch(
        `${API_URL}/api/v1/appointments/my`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch appointments."
        );
      }

      setAppointments(data.appointments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Cancel appointment
  const handleCancel = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/appointments/${appointmentId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Appointment cancellation failed."
        );
      }

      // Update the appointment list without another API request
      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status: "cancelled" }
            : appointment
        )
      );

      alert("Appointment cancelled successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  // Apply filters
  const filteredAppointments = appointments.filter(
    (appointment) => {
      const matchesStatus =
        statusFilter === "all" ||
        appointment.status === statusFilter;

      const matchesVisit =
        visitFilter === "all" ||
        appointment.visitType === visitFilter;

      return matchesStatus && matchesVisit;
    }
  );

  if (loading) {
    return <p>Loading appointments...</p>;
  }

  return (
    <div className="appointments-page">
      <h2>My Appointments</h2>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Filters */}
      <div className="appointment-filters">
        <label>
          Filter by Status:
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked In</option>
            <option value="in-consultation">
              In Consultation
            </option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label>
          Filter by Visit Type:
          <select
            value={visitFilter}
            onChange={(e) =>
              setVisitFilter(e.target.value)
            }
          >
            <option value="all">All Visit Types</option>
            <option value="in-person">In Person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {/* Appointment list */}
      {filteredAppointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div className="appointments-list">
          {filteredAppointments.map((appointment) => (
            <div
              className="appointment-card"
              key={appointment._id}
            >
              <h3>{appointment.appointmentNo}</h3>

              <p>
                <strong>Doctor:</strong>{" "}
                {appointment.doctorId?.name || "Doctor"}
              </p>

              <p>
                <strong>Specialization:</strong>{" "}
                {appointment.doctorId?.specialization || "N/A"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(appointment.date).toLocaleDateString()}
              </p>

              <p>
                <strong>Time:</strong>{" "}
                {appointment.timeSlot}
              </p>

              <p>
                <strong>Visit Type:</strong>{" "}
                {appointment.visitType}
              </p>

              <p>
                <strong>Fee:</strong> ₹{appointment.fee}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {appointment.status}
              </p>

              {appointment.status === "booked" && (
                <button
                  onClick={() =>
                    handleCancel(appointment._id)
                  }
                  disabled={cancellingId === appointment._id}
                >
                  {cancellingId === appointment._id
                    ? "Cancelling..."
                    : "Cancel Appointment"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
