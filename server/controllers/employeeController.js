
const User = require("../models/User");

// GET ALL NORMAL EMPLOYEES
const getEmployees = async (req, res) => {
    try {
        const { search = "", page = 1, limit = 10 } = req.query;

        const pageNumber = Math.max(1, Number(page) || 1);
        const limitNumber = Math.min(100, Math.max(1, Number(limit) || 10));

        // Include old records where isDeleted field does not exist
        const filter = {
            role: "employee",
            isDeleted: { $ne: true }
        };

        if (search.trim()) {
            filter.$or = [
                { name: { $regex: search.trim(), $options: "i" } },
                { email: { $regex: search.trim(), $options: "i" } },
                { department: { $regex: search.trim(), $options: "i" } },
                { designation: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const totalEmployees = await User.countDocuments(filter);

        const employees = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber);

        res.status(200).json({
            success: true,
            totalEmployees,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalEmployees / limitNumber),
            employees
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch employees.",
            error: error.message
        });
    }
};

// GET SINGLE EMPLOYEE
const getEmployeeById = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee",
            isDeleted: { $ne: true }
        }).select("-password");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid employee ID."
        });
    }
};

// UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
    try {
        const { name, email, department, designation } = req.body;

        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee",
            isDeleted: { $ne: true }
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        if (email !== undefined) {
            if (!email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Email cannot be empty."
                });
            }

            const normalizedEmail = email.toLowerCase().trim();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: employee._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "This email is already registered."
                });
            }

            employee.email = normalizedEmail;
        }

        if (name !== undefined) employee.name = name;
        if (department !== undefined) employee.department = department;
        if (designation !== undefined) employee.designation = designation;

        await employee.save();

        res.status(200).json({
            success: true,
            message: "Employee updated successfully!",
            employee: {
                id: employee._id,
                name: employee.name,
                email: employee.email,
                department: employee.department,
                designation: employee.designation,
                isActive: employee.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update employee.",
            error: error.message
        });
    }
};

// MOVE EMPLOYEE TO RECYCLE BIN
const deleteEmployee = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee",
            isDeleted: { $ne: true }
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        employee.wasActive = employee.isActive;
        employee.isActive = false;
        employee.isDeleted = true;
        employee.deletedAt = new Date();

        await employee.save();

        res.status(200).json({
            success: true,
            message: "Employee moved to Recycle Bin. It will be permanently deleted after 30 days."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to move employee to Recycle Bin.",
            error: error.message
        });
    }
};

// GET RECYCLE BIN EMPLOYEES
const getRecycleBinEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee",
            isDeleted: true
        })
            .select("-password")
            .sort({ deletedAt: -1 });

        res.status(200).json({
            success: true,
            totalEmployees: employees.length,
            employees
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch Recycle Bin.",
            error: error.message
        });
    }
};

// RESTORE EMPLOYEE
const restoreEmployee = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee",
            isDeleted: true
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found in Recycle Bin."
            });
        }

        employee.isDeleted = false;
        employee.deletedAt = null;
        employee.isActive = employee.wasActive ?? true;

        await employee.save();

        res.status(200).json({
            success: true,
            message: "Employee restored successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to restore employee.",
            error: error.message
        });
    }
};

// PERMANENTLY DELETE EMPLOYEE
const permanentlyDeleteEmployee = async (req, res) => {
    try {
        const employee = await User.findOneAndDelete({
            _id: req.params.id,
            role: "employee",
            isDeleted: true
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found in Recycle Bin."
            });
        }

        res.status(200).json({
            success: true,
            message: "Employee permanently deleted."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to permanently delete employee.",
            error: error.message
        });
    }
};

module.exports = {
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    getRecycleBinEmployees,
    restoreEmployee,
    permanentlyDeleteEmployee
};
