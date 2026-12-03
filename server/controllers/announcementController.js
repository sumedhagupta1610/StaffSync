const Announcement = require("../models/Announcement");

// Create announcement - HR only
const createAnnouncement = async (req, res) => {
    try {
        const { title, message, audience } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: "Title and message are required."
            });
        }

        const announcement = await Announcement.create({
            title,
            message,
            audience: audience || "all",
            postedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Announcement published successfully.",
            announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get announcements according to logged-in user's role
const getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find({
            audience: { $in: ["all", req.user.role] }
        })
            .populate("postedBy", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            announcements
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update announcement - HR only
const updateAnnouncement = async (req, res) => {
    try {
        const { title, message, audience } = req.body;

        const announcement = await Announcement.findByIdAndUpdate(
            req.params.id,
            { title, message, audience },
            { new: true, runValidators: true }
        );

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Announcement updated successfully.",
            announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete announcement - HR only
const deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndDelete(
            req.params.id
        );

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Announcement deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createAnnouncement,
    getAnnouncements,
    updateAnnouncement,
    deleteAnnouncement
};