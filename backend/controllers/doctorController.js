
const Doctor = require("../models/Doctor");
const cache = require("../config/cache");

// GET all available doctors with caching
const getDoctors = async (req, res) => {
  try {
    const cacheKey = "doctors";

    // Check cache first
    const cachedDoctors = cache.get(cacheKey);

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors,
      });
    }

    // Cache MISS: fetch from MongoDB
    const doctors = await Doctor.find({
      available: true,
    }).sort({ name: 1 });

    cache.set(cacheKey, doctors);

    res.set("X-Cache", "MISS");

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Get doctors error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch doctors.",
    });
  }
};

// UPDATE doctor profile
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      {
        $set: {
          name: req.body.name,
          specialization: req.body.specialization,
          consultationFee: req.body.consultationFee,
          available: req.body.available,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    // Invalidate cache after doctor update
    cache.del("doctors");

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully.",
      doctor,
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to update doctor.",
      error: error.message,
    });
  }
};

module.exports = {
  getDoctors,
  updateDoctor,
};
