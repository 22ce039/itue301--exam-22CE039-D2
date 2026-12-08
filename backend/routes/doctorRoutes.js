
const express = require("express");
const router = express.Router();

const {
  getDoctors,
  updateDoctor,
} = require("../controllers/doctorController");

const {
  authGuard,
  authorize,
} = require("../middleware/authMiddleware");

// GET all available doctors
router.get("/", getDoctors);

// PATCH doctor profile
router.patch(
  "/:id",
  authGuard,
  authorize("doctor"),
  updateDoctor
);

module.exports = router;
