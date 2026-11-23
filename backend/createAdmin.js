const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("./models/User");

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || "SmartSpace Admin";
    if (!email || !password || password.length < 6) {
      throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 6 characters before provisioning an administrator.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Demote any other existing admin accounts so only the designated email is ADMIN
    const demoted = await User.updateMany(
      { email: { $ne: email }, role: "ADMIN" },
      { $set: { role: "USER" } }
    );
    if (demoted.modifiedCount > 0) {
      console.log(`Demoted ${demoted.modifiedCount} other account(s) from ADMIN to USER.`);
    }

    let admin = await User.findOne({ email });

    if (admin) {
      admin.role = "ADMIN";
      admin.password = hashedPassword;
      admin.isActive = true;
      if (name) admin.name = name;
      await admin.save();
      console.log("Existing account updated to ADMIN with new password.");
    } else {
      admin = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "ADMIN",
        profileImage: "",
        isActive: true,
      });
      console.log("New ADMIN account created successfully.");
    }

    // Verify all admin accounts in database
    const allAdmins = await User.find({ role: "ADMIN" }).select("email role");

    console.log("=================================");
    console.log("ADMIN SETUP COMPLETE");
    console.log("=================================");
    console.log("Active Admin(s):", allAdmins);
    console.log("=================================");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating admin:", error.message);
    if (mongoose.connection.readyState) await mongoose.disconnect();
    process.exitCode = 1;
  }
};

createAdmin();
