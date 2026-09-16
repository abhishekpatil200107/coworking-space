const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("./models/User");

dotenv.config();

const createOwner = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const email = "owner@smartspace.com";
    const password = "Owner@123";
    const name = "SmartSpace Owner";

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
      phone: "9999999999",
      role: "SPACE_OWNER",
      profileImage: "",
      isActive: true,
    });

    console.log("=================================");
    console.log("SPACE OWNER CREATED SUCCESSFULLY");
    console.log("=================================");
    console.log("Email:", owner.email);
    console.log("Password:", password);
    console.log("Role:", owner.role);
    console.log("=================================");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating owner:", error.message);

    await mongoose.disconnect();
  }
};

createOwner();