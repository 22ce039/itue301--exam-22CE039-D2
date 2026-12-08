
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

const {
  authGuard,
  authorize,
} = require("../middleware/authMiddleware");

const validateAppointment = require("../middleware/validateAppointment");

// Patient books appointment
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  bookAppointment
);

// Patient views own appointments
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

// Patient cancels own appointment
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment
);

// Doctor updates appointment status
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  updateAppointmentStatus
);

module.exports = router;
