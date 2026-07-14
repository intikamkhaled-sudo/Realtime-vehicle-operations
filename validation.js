const { body, validationResult } = require("express-validator");
const mongoose = require("mongoose");

// ===============================================
// Validate Mongo ObjectId
// ===============================================

const validateObjectId = (req, res, next) => {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {

        return res.status(400).json({

            success: false,
            message: "Invalid telemetry ID"

        });

    }

    next();

};

// ===============================================
// Create Telemetry Validation
// ===============================================

const validateTelemetry = [

    body("vehicleID")
        .exists()
        .withMessage("vehicleID is required")
        .isString()
        .trim()
        .notEmpty(),

    body("speed")
        .exists()
        .withMessage("Speed is required")
        .isFloat({ min: 0, max: 250 }),

    body("rpm")
        .optional()
        .isFloat({ min: 0, max: 10000 }),

    body("fuelLevel")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("fuelConsumption")
        .optional()
        .isFloat({ min: 0 }),

    body("engineTemperature")
        .optional()
        .isFloat({ min: -40, max: 200 }),

    body("coolantTemperature")
        .optional()
        .isFloat({ min: -40, max: 150 }),

    body("oilPressure")
        .optional()
        .isFloat({ min: 0 }),

    body("engineLoad")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("throttlePosition")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("gear")
        .optional()
        .isString()
        .trim(),

    body("tripDistance")
        .optional()
        .isFloat({ min: 0 }),

    body("odometer")
        .optional()
        .isFloat({ min: 0 }),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 }),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 }),

    body("gpsStatus")
        .optional()
        .isIn(["FIX", "NO FIX"])

];

// ===============================================
// Update Validation
// ===============================================

const validateTelemetryUpdate = [

    body("vehicleID")
        .optional()
        .isString(),

    body("speed")
        .optional()
        .isFloat({ min: 0, max: 250 }),

    body("rpm")
        .optional()
        .isFloat({ min: 0, max: 10000 }),

    body("fuelLevel")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("fuelConsumption")
        .optional()
        .isFloat({ min: 0 }),

    body("engineTemperature")
        .optional()
        .isFloat({ min: -40, max: 200 }),

    body("coolantTemperature")
        .optional()
        .isFloat({ min: -40, max: 150 }),

    body("oilPressure")
        .optional()
        .isFloat({ min: 0 }),

    body("engineLoad")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("throttlePosition")
        .optional()
        .isFloat({ min: 0, max: 100 }),

    body("gear")
        .optional()
        .isString()
        .trim(),

    body("tripDistance")
        .optional()
        .isFloat({ min: 0 }),

    body("odometer")
        .optional()
        .isFloat({ min: 0 }),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 }),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 }),

    body("gpsStatus")
        .optional()
        .isIn(["FIX", "NO FIX"])

];

// ===============================================
// Validation Result
// ===============================================

const validateRequest = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {

        return res.status(400).json({

            success: false,

            errors: errors.array()

        });

    }

    next();

};

// ===============================================

module.exports = {

    validateObjectId,

    validateTelemetry,

    validateTelemetryUpdate,

    validateRequest

};