
const allowedSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      message: "All appointment fields are required.",
    });
  }

  if (!/^[0-9a-fA-F]{24}$/.test(doctorId)) {
    return res.status(400).json({
      message: "Invalid doctor ID.",
    });
  }

  if (Number.isNaN(Date.parse(date))) {
    return res.status(400).json({
      message: "Invalid appointment date.",
    });
  }

  if (new Date(date).setHours(0, 0, 0, 0) <
      new Date().setHours(0, 0, 0, 0)) {
    return res.status(400).json({
      message: "Appointment date cannot be in the past.",
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      message: "Invalid appointment time slot.",
    });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      message: "Visit type must be in-person or video.",
    });
  }

  next();
};

module.exports = validateAppointment;
