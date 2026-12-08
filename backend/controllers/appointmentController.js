
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // Find doctor
    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.available) {
      return res.status(404).json({
        message: "Doctor not found or unavailable.",
      });
    }

    const appointmentDate = new Date(date);

    // Prevent past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const bookingDay = new Date(appointmentDate);
    bookingDay.setHours(0, 0, 0, 0);

    if (bookingDay < today) {
      return res.status(400).json({
        message: "Cannot book an appointment in the past.",
      });
    }

    // Check whether the doctor's time slot is already booked
    const startOfDay = new Date(appointmentDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(24, 0, 0, 0);

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked.",
      });
    }

    // Calculate fee on the server
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // Generate appointment number
    const appointmentNo = "MED" + Date.now();

    // Save appointment
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked",
    });

    // Trigger asynchronous appointment reminder event
    appointmentEvents.emit("appointmentBooked", appointment);

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment,
    });

  } catch (error) {
    console.error("Booking error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This time slot is already booked.",
      });
    }

    return res.status(500).json({
      message: "Booking failed.",
      error: error.message,
    });
  }
};


// Get logged-in patient's appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id,
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      appointments,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch appointments.",
      error: error.message,
    });
  }
};


// Cancel appointment (owner only)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        message: "Only booked appointments can be cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Cancellation failed.",
      error: error.message,
    });
  }
};


// Doctor updates appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "checked-in",
      "in-consultation",
      "completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findById(
      req.params.id
    );

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    // Verify that the logged-in doctor owns this appointment
    const doctor = await Doctor.findOne({
      _id: appointment.doctorId,
      userId: req.user.id,
    });

    if (!doctor) {
      return res.status(403).json({
        message: "You cannot update another doctor's appointment.",
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment status updated.",
      appointment,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Status update failed.",
      error: error.message,
    });
  }
};


// Export controller functions
module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
