
const mongoose = require("mongoose");

const trainingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        trainer: {
            type: String,
            required: true,
            trim: true
        },
        trainingDate: {
            type: Date,
            required: true
        },
        duration: {
            type: String,
            required: true,
            trim: true
        },
        mode: {
            type: String,
            enum: ["Online", "Offline"],
            default: "Online"
        },
        audience: {
            type: String,
            enum: ["all", "hr", "manager", "employee"],
            default: "all"
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

trainingSchema.index({ trainingDate: 1 });

module.exports = mongoose.model("Training", trainingSchema);
