
const Training = require("../models/Training");

// Create Training - HR only
const createTraining = async (req, res) => {
    try {
        const {
            title,
            description,
            trainer,
            trainingDate,
            duration,
            mode,
            audience
        } = req.body;

        if (!title || !description || !trainer || !trainingDate || !duration) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        const training = await Training.create({
            title,
            description,
            trainer,
            trainingDate,
            duration,
            mode: mode || "Online",
            audience: audience || "all",
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Training created successfully.",
            training
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Trainings according to user role
const getTrainings = async (req, res) => {
    try {
        const trainings = await Training.find({
            audience: { $in: ["all", req.user.role] }
        })
            .populate("createdBy", "name")
            .sort({ trainingDate: 1 });

        res.status(200).json({
            success: true,
            trainings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Training - HR only
const updateTraining = async (req, res) => {
    try {
        const {
            title,
            description,
            trainer,
            trainingDate,
            duration,
            mode,
            audience
        } = req.body;

        const training = await Training.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                trainer,
                trainingDate,
                duration,
                mode,
                audience
            },
            { new: true, runValidators: true }
        );

        if (!training) {
            return res.status(404).json({
                success: false,
                message: "Training not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Training updated successfully.",
            training
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Training - HR only
const deleteTraining = async (req, res) => {
    try {
        const training = await Training.findByIdAndDelete(req.params.id);

        if (!training) {
            return res.status(404).json({
                success: false,
                message: "Training not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Training deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createTraining,
    getTrainings,
    updateTraining,
    deleteTraining
};
