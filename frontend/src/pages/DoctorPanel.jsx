
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API_URL = import.meta.env.VITE_API_URL;

const DoctorPanel = () => {
  const { token } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch doctor's appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/v1/appointments/doctor`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load appointments"
          );
        }

        setAppointments(data.appointments || []);

      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token]);

  if (loading) {
    return <h2 className="page-container">Loading doctor panel...</h2>;
  }

  return (
    <div className="page-container">
      <h2>Doctor Dashboard</h2>

      <p>Manage and view your patient appointments.</p>

      {message && (
        <p className="message">{message}</p>
      )}

      {appointments.length === 0 ? (
        <p>No appointments available.</p>
      ) : (
        <div className="appointments-list">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={
                appointment.doctor?.name || "You"
              }
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorPanel;
