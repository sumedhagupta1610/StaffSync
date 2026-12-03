
const Leave = require("../models/Leave");

// Apply for Leave
const applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        if (!leaveType || !startDate || !endDate || !reason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave dates."
            });
        }

        const startDay = Date.UTC(
            start.getUTCFullYear(),
            start.getUTCMonth(),
            start.getUTCDate()
        );

        const endDay = Date.UTC(
            end.getUTCFullYear(),
            end.getUTCMonth(),
            end.getUTCDate()
        );

        if (startDay < endDay - (endDay - startDay)) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date."
            });
        }

        if (startDay > endDay) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date."
            });
        }

        const todayString = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata"
        }).format(new Date());

        const today = new Date(`${todayString}T00:00:00.000Z`);
        if (startDay < today.getTime()) {
            return res.status(400).json({
                success: false,
                message: "Past dates cannot be selected."
            });
        }

        const totalDays = Math.floor(
            (endDay - startDay) / (24 * 60 * 60 * 1000)
        ) + 1;

        const overlappingLeave = await Leave.findOne({
            user: req.user._id,
            status: { $in: ["Pending", "Approved"] },
            startDate: { $lte: end },
            endDate: { $gte: start }
        });

        if (overlappingLeave) {
            return res.status(400).json({
                success: false,
                message: "You already have a leave request for these dates."
            });
        }

        const leave = await Leave.create({
            user: req.user._id,
            leaveType,
            startDate: start,
            endDate: end,
            totalDays,
            reason: reason.trim()
        });

        res.status(201).json({
            success: true,
            message: "Leave application submitted successfully.",
            leave
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Logged-in User's Leaves
const getMyLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: leaves.length,
            leaves
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Leave Requests (HR and Manager)
const getAllLeaves = async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) {
            filter.status = req.query.status;
        }

        const leaves = await Leave.find(filter)
            .populate("user", "name email department designation role")
            .populate("reviewedBy", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: leaves.length,
            leaves
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve or Reject Leave
const updateLeaveStatus = async (req, res) => {
    try {
        const { status, reviewComment } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected."
            });
        }

        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found."
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This leave request has already been reviewed."
            });
        }

        leave.status = status;
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();
        leave.reviewComment = reviewComment?.trim() || "";

        await leave.save();

        res.status(200).json({
            success: true,
            message: `Leave ${status.toLowerCase()} successfully.`,
            leave
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Cancel Pending Leave Request
const cancelLeave = async (req, res) => {
    try {
        const leave = await Leave.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found."
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending leave requests can be cancelled."
            });
        }

        await Leave.findByIdAndDelete(leave._id);

        res.status(200).json({
            success: true,
            message: "Leave request cancelled successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus,
    cancelLeave
};
