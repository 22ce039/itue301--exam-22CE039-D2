
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      unique: true,
      required: true,
    },

    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    timeSlot: {
      type: String,
      required: true,
      enum: [
        "09:00",
        "09:30",
        "10:00",
        "10:30",
        "11:00",
        "11:30",
        "12:00",
        "12:30",
      ],
    },

    visitType: {
      type: String,
      enum: ["in-person", "video"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "booked",
        "checked-in",
        "in-consultation",
        "completed",
        "cancelled",
      ],
      default: "booked",
    },

    fee: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double booking for the same doctor, date and time.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $ne: "cancelled" },
    },
  }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
