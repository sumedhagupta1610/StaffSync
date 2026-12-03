
const express = require("express");
const router = express.Router();

const {
    loginUser,
    createUser
} = require("../controllers/authController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Login API - Public
router.post("/login", loginUser);

// Create user API - HR Only
router.post(
    "/create-user",
    protect,
    authorize("hr"),
    createUser
);

module.exports = router;
