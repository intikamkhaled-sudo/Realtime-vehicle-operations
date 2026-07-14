const express = require("express");

const router = express.Router();

const {
    addTelemetry,
    getTelemetry,
    getLatestTelemetry,
    getLatestVehicles,
    getTelemetryStats,
    getVehicleLatestTelemetry,
    getTelemetryById,
    updateTelemetry,
    deleteTelemetry
} = require("../controllers/telemetryController");

const {

    validateObjectId,
    validateTelemetry,
    validateTelemetryUpdate,
    validateRequest

} = require("../middleware/validation");

// Get all telemetry
router.get("/", getTelemetry);

// Latest telemetry
router.get("/latest", getLatestTelemetry);
router.get("/vehicles/latest", getLatestVehicles);
// Telemetry stats
router.get("/stats", getTelemetryStats);

// Latest telemetry for vehicle
router.get("/vehicle/:vehicleID", getVehicleLatestTelemetry);

// Get by ID
router.get(
    "/id/:id",
    validateObjectId,
    getTelemetryById
);

// Add telemetry
router.post(
    "/",
    validateTelemetry,
    validateRequest,
    addTelemetry
);

// Update telemetry
router.put(
    "/id/:id",
    validateObjectId,
    validateTelemetryUpdate,
    validateRequest,
    updateTelemetry
);

// Delete telemetry
router.delete(
    "/id/:id",
    validateObjectId,
    deleteTelemetry
);

module.exports = router;