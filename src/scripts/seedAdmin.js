import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/user.model.js";
import { ROLES } from "../constants/roles.js";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const seedAdmin = async () => {
  const exists = await User.findOne({ role: ROLES.ADMIN });
  if (exists) {
    console.log("Admin already exists");
    process.exit();
  }

  await User.create({
    username: "admin",
    email: "admin@system.com",
    password: "Admin@123",
    role: ROLES.ADMIN,
  });

  console.log("Admin created successfully");
  process.exit();
};

seedAdmin();
