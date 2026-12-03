
const Attendance = require("../models/Attendance");

const getTodayDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata"
    }).format(new Date());
};

// Employee / Manager: Mark Check-In
const markCheckIn = async (req, res) => {
    try {
        const today = getTodayDate();

        const existingAttendance = await Attendance.findOne({
            user: req.user._id,
            date: today
        });

        if (existingAttendance) {
            return res.status(400).json({
                success: false,
                message: "You have already checked in today."
            });
        }

        const attendance = await Attendance.create({
            user: req.user._id,
            date: today,
            checkIn: new Date(),
            status: "Present"
        });

        res.status(201).json({
            success: true,
            message: "Check-in marked successfully!",
            attendance
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "You have already checked in today."
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Employee / Manager: Mark Check-Out
const markCheckOut = async (req, res) => {
    try {
        const today = getTodayDate();

        const attendance = await Attendance.findOne({
            user: req.user._id,
            date: today
        });

        if (!attendance) {
            return res.status(400).json({
                success: false,
                message: "Please check in first."
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: "You have already checked out today."
            });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.status(200).json({
            success: true,
            message: "Check-out marked successfully!",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Employee / Manager: View Own Attendance
const getMyAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({
            user: req.user._id
        }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// HR: View All Employees' Attendance
const getAllAttendance = async (req, res) => {
    try {
        const filter = {};

        if (req.query.date) {
            filter.date = req.query.date;
        }

        const attendance = await Attendance.find(filter)
            .populate("user", "name email department designation role")
            .sort({ date: -1, checkIn: -1 });

        res.status(200).json({
            success: true,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    markCheckIn,
    markCheckOut,
    getMyAttendance,
    getAllAttendance
};
