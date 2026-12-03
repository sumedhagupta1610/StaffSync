const express = require("express");
const router = express.Router();

const {
    createAnnouncement,
    getAnnouncements,
    updateAnnouncement,
    deleteAnnouncement
} = require("../controllers/announcementController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getAnnouncements);

router.post("/", authorize("hr"), createAnnouncement);

router.put("/:id", authorize("hr"), updateAnnouncement);

router.delete("/:id", authorize("hr"), deleteAnnouncement);

module.exports = router;