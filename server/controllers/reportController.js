
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");

const getReportSummary = async (req, res) => {
    try {
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata"
        }).format(new Date());

        const [employees, managers, attendance, pendingLeaves, approvedLeaves, rejectedLeaves, recentLeaves] =
            await Promise.all([
                User.countDocuments({
                    role: "employee",
                    isActive: true,
                    isDeleted: { $ne: true }
                }),
                User.countDocuments({
                    role: "manager",
                    isActive: true,
                    isDeleted: { $ne: true }
                }),
                Attendance.find({ date: today }).populate("user", "name email"),
                Leave.countDocuments({ status: "Pending" }),
                Leave.countDocuments({ status: "Approved" }),
                Leave.countDocuments({ status: "Rejected" }),
                Leave.find()
                    .populate("user", "name email")
                    .sort({ createdAt: -1 })
                    .limit(10)
            ]);

        const present = attendance.filter(
            item => item.status === "Present"
        ).length;

        const absent = attendance.filter(
            item => item.status === "Absent"
        ).length;

        const halfDay = attendance.filter(
            item => item.status === "Half Day"
        ).length;

        res.status(200).json({
            success: true,
            summary: {
                employees,
                managers,
                totalAttendance: attendance.length,
                present,
                absent,
                halfDay,
                pendingLeaves,
                approvedLeaves,
                rejectedLeaves
            },
            attendance,
            recentLeaves
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getReportSummary };
