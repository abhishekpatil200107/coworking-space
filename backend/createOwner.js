const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("./models/User");

dotenv.config();

const createOwner = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
    const password = process.env.OWNER_PASSWORD;
    const name = process.env.OWNER_NAME || "SmartSpace Owner";
    if (!email || !password || password.length < 12) {
      throw new Error("Set OWNER_EMAIL and an OWNER_PASSWORD of at least 12 characters before provisioning an owner.");
    }

    const existingOwner = await User.findOne({ email });

    if (existingOwner) {
      console.log("Owner account already exists.");

      await mongoose.disconnect();
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const owner = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "SPACE_OWNER",
      profileImage: "",
      isActive: true,
    });

    console.log("=================================");
    console.log("SPACE OWNER CREATED SUCCESSFULLY");
    console.log("=================================");
    console.log("Email:", owner.email);
    console.log("Role:", owner.role);
    console.log("=================================");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating owner:", error.message);
    if (mongoose.connection.readyState) await mongoose.disconnect();
    process.exitCode = 1;
  }
};

createOwner();