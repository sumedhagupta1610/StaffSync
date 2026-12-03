
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");

dotenv.config();

const createHR = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingHR = await User.findOne({ role: "hr" });

        if (existingHR) {
            console.log("HR account already exists!");
            return;
        }

        const { HR_NAME, HR_EMAIL, HR_PASSWORD } = process.env;

        if (!HR_NAME || !HR_EMAIL || !HR_PASSWORD) {
            throw new Error("Please add HR details in your .env file.");
        }

        const existingUser = await User.findOne({
            email: HR_EMAIL.toLowerCase().trim()
        });

        if (existingUser) {
            throw new Error("This email is already registered.");
        }

        await User.create({
            name: HR_NAME,
            email: HR_EMAIL,
            password: HR_PASSWORD,
            role: "hr"
        });

        console.log("Initial HR account created successfully!");

    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createHR();
