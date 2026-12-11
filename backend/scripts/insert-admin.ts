import mongoose from "mongoose";
import { User } from "../src/models/user.js";
import { hashPassword } from "../src/features/users/modules/hash-password.js";
import jwt from "jsonwebtoken";
import { config } from "../src/config.js";

const insertAdmin = async (): Promise<void> => {
    try {
        await mongoose.connect(config.MONGODB_URI);
        console.log(`Connected to MongoDB : ${config.MONGODB_URI}`);
        const adminEmail = "admin@mail.com";
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log("Admin user already exists");
            process.exit(0);
        }
        const hashedPassword = await hashPassword("pegel1nux");
        const admin = new User({
            email: adminEmail,
            password: hashedPassword,
            username: "Administrator",
            role: "admin",
        });
        await admin.save();
        console.log("Admin user created successfully");
        console.log(`Email: ${adminEmail}`);
        console.log("Password: *****");
        const payload = {
            id: admin._id.toString(),
            email: adminEmail,
            role: admin.role,
        };
        const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn: "3d" });
        console.log("\nGenerated JWT Token:");
        console.log(token);
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    } catch (error) {
        console.error("Error inserting admin:", error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

insertAdmin();