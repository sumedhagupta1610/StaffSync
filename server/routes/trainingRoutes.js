
const express = require("express");
const router = express.Router();

const {
    createTraining,
    getTrainings,
    updateTraining,
    deleteTraining
} = require("../controllers/trainingController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getTrainings);

router.post("/", authorize("hr"), createTraining);

router.put("/:id", authorize("hr"), updateTraining);

router.delete("/:id", authorize("hr"), deleteTraining);

module.exports = router;
