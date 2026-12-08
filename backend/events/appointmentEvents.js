
const EventEmitter = require("events");

const appointmentEvents = new EventEmitter();

// Listen for appointment booking events
appointmentEvents.on("appointmentBooked", (appointment) => {
  setImmediate(() => {
    console.log("Appointment reminder event triggered!");

    console.log(
      `Reminder: Appointment ${appointment.appointmentNo} has been booked.`
    );

    console.log(
      `Appointment date: ${appointment.date}`
    );

    console.log(
      `Time slot: ${appointment.timeSlot}`
    );
  });
});

module.exports = appointmentEvents;
