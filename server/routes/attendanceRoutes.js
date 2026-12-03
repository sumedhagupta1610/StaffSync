
const express = require("express");
const router = express.Router();

const {
    markCheckIn,
    markCheckOut,
    getMyAttendance,
    getAllAttendance
} = require("../controllers/attendanceController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All attendance routes require login
router.use(protect);

// Employee and Manager routes
router.post("/check-in", authorize("employee", "manager"), markCheckIn);
router.post("/check-out", authorize("employee", "manager"), markCheckOut);
router.get("/my", authorize("employee", "manager"), getMyAttendance);

// HR route
router.get("/all", authorize("hr"), getAllAttendance);

module.exports = router;
