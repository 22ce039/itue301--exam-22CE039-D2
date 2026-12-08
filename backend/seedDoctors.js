
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const Doctor = require("./models/Doctor");
const bcrypt = require("bcryptjs");

dotenv.config();

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding.");

    const doctors = [
      {
        name: "Dr. Anvar",
        email: "anvar@medislot.com",
        specialization: "Cardiologist",
        consultationFee: 800,
      },
      {
        name: "Dr. Mihir",
        email: "mihir@medislot.com",
        specialization: "Dermatologist",
        consultationFee: 600,
      },
      {
        name: "Dr. Stephan",
        email: "stephan@medislot.com",
        specialization: "Neurologist",
        consultationFee: 1000,
      },
    ];

    for (const doctorData of doctors) {
      let user = await User.findOne({
        email: doctorData.email,
      });

      if (!user) {
        const hashedPassword = await bcrypt.hash(
          "Doctor123",
          10
        );

        user = await User.create({
          name: doctorData.name,
          email: doctorData.email,
          password: hashedPassword,
          role: "doctor",
        });
      } else {
        user.name = doctorData.name;
        user.role = "doctor";
        await user.save();
      }

      await Doctor.findOneAndUpdate(
        { userId: user._id },
        {
          userId: user._id,
          name: doctorData.name,
          specialization: doctorData.specialization,
          consultationFee: doctorData.consultationFee,
          available: true,
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

      console.log(`${doctorData.name} added successfully.`);
    }

    console.log("All 3 doctors seeded successfully!");
  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
