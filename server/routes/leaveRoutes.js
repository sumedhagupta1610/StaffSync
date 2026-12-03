
const express = require("express");
const router = express.Router();

const {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus,
    cancelLeave
} = require("../controllers/leaveController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Employee and Manager
router.post("/apply", authorize("employee", "manager"), applyLeave);
router.get("/my", authorize("employee", "manager"), getMyLeaves);
router.delete("/:id", authorize("employee", "manager"), cancelLeave);

// HR and Manager
router.get("/all", authorize("hr", "manager"), getAllLeaves);
router.patch("/:id/status", authorize("hr", "manager"), updateLeaveStatus);

module.exports = router;
