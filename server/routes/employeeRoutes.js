
const express = require("express");
const router = express.Router();

const {
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    getRecycleBinEmployees,
    restoreEmployee,
    permanentlyDeleteEmployee
} = require("../controllers/employeeController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All routes require HR authentication
router.use(protect, authorize("hr"));

// RECYCLE BIN ROUTES
// Keep these above /:id routes
router.get("/recycle-bin", getRecycleBinEmployees);
router.patch("/:id/restore", restoreEmployee);
router.delete("/:id/permanent", permanentlyDeleteEmployee);

// EMPLOYEE ROUTES
router.get("/", getEmployees);
router.get("/:id", getEmployeeById);
router.put("/:id", updateEmployee);

// Move employee to Recycle Bin
router.delete("/:id", deleteEmployee);

module.exports = router;
