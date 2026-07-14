const mongoose = require("mongoose");

const telemetrySchema = new mongoose.Schema(
{
    vehicleID: {
        type: String,
        required: true,
        trim: true
    },

    speed: {
        type: Number,
        default: 0,
        min: 0
    },

    rpm: {
        type: Number,
        default: 0,
        min: 0
    },

    fuelLevel: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    fuelConsumption: {
        type: Number,
        default: 0,
        min: 0
    },

    engineTemperature: {
        type: Number,
        default: 0
    },

    coolantTemperature: {
        type: Number,
        default: 0
    },

    oilPressure: {
        type: Number,
        default: 0
    },

    engineLoad: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    throttlePosition: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    gear: {
        type: String,
        default: "N"
    },

    tripDistance: {
        type: Number,
        default: 0
    },

    odometer: {
        type: Number,
        default: 0
    },

    latitude: {
        type: Number,
        default: 30.0444
    },

    longitude: {
        type: Number,
        default: 31.2357
    },

    gpsStatus: {
        type: String,
        enum: ["FIX", "NO FIX"],
        default: "FIX"
    }

},
{
    timestamps: true
});

// ===============================
// Indexes
// ===============================

telemetrySchema.index({
    vehicleID: 1,
    createdAt: -1
});

telemetrySchema.index({
    latitude: 1,
    longitude: 1
});

module.exports = mongoose.model(
    "Telemetry",
    telemetrySchema
);