const mongoose = require("mongoose");
const Telemetry = require("../models/Telemetry");

const inMemoryTelemetry = [];

const isMongoReady = () => mongoose.connection.readyState === 1;

const getValidationMessage = (error) => {
    if (error instanceof mongoose.Error.ValidationError) {
        const firstError = Object.values(error.errors)[0];
        return firstError?.message || error.message;
    }

    return error.message;
};

const getInMemoryTelemetry = () => {
    return [...inMemoryTelemetry].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const addTelemetry = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object") {
            return res.status(400).json({
                success: false,
                message: "Invalid telemetry payload"
            });
        }

        const payload = { ...req.body };
        const telemetry = new Telemetry(payload);

        await telemetry.validate();

        if (!isMongoReady()) {
            const fallbackPayload = {
                ...payload,
                createdAt: new Date(),
                updatedAt: new Date()
            };

            inMemoryTelemetry.push(fallbackPayload);

            return res.status(201).json({
                success: true,
                message: "Telemetry Saved Successfully (in-memory fallback)",
                data: fallbackPayload
            });
        }

        const savedTelemetry = await telemetry.save();

        return res.status(201).json({
            success: true,
            message: "Telemetry Saved Successfully",
            data: savedTelemetry
        });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({
                success: false,
                message: getValidationMessage(error)
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getTelemetry = async (req, res) => {
    try {
        if (!isMongoReady()) {
            const data = getInMemoryTelemetry();

            return res.status(200).json({
                success: true,
                page: 1,
                limit: 10,
                count: data.length,
                total: data.length,
                data
            });
        }

        const filter = {};
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
        const minSpeed = req.query.minSpeed;
        const maxSpeed = req.query.maxSpeed;
        const requestSort = req.query.sort || "-createdAt";

        console.log("========== GET TELEMETRY ==========");
        console.log("Query:", req.query);
        console.log("Filter:", filter);
        console.log("Sort:", requestSort);
        console.log("Page:", page);
        console.log("Limit:", limit);

        if (req.query.vehicleID) {
            filter.vehicleID = req.query.vehicleID;
        }

        if (minSpeed !== undefined && minSpeed !== "") {
            filter.speed = { ...filter.speed, $gte: Number(minSpeed) };
        }

        if (maxSpeed !== undefined && maxSpeed !== "") {
            filter.speed = { ...filter.speed, $lte: Number(maxSpeed) };
        }

        const validSortFields = ["createdAt", "speed", "fuelLevel"];
        const sortField = validSortFields.includes(requestSort.replace(/^-/, ""))
            ? requestSort
            : "-createdAt";

        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            Telemetry.find(filter)
                .sort(sortField)
                .skip(skip)
                .limit(limit),
            Telemetry.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Telemetry retrieved successfully",
            page,
            limit,
            count: data.length,
            total,
            data
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getTelemetryById = async (req, res) => {
    try {
        if (!isMongoReady()) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid telemetry ID"
            });
        }

        const data = await Telemetry.findById(req.params.id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Telemetry not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Telemetry retrieved successfully",
            data
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

const getLatestTelemetry = async (req, res) => {
    try {
        if (!isMongoReady()) {
            const latest = getInMemoryTelemetry()[0];

            if (!latest) {
                return res.status(404).json({
                    success: false,
                    message: "No telemetry data found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Latest telemetry retrieved successfully",
                data: latest
            });
        }

        const latest = await Telemetry.findOne().sort({ createdAt: -1 }).limit(1);

        if (!latest) {
            return res.status(404).json({
                success: false,
                message: "No telemetry data found"
            });
        }

        return res.status(200).json({
            success: true,
            data: latest
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getVehicleLatestTelemetry = async (req, res) => {
    try {
        if (!isMongoReady()) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable"
            });
        }

        const latest = await Telemetry.findOne({
            vehicleID: req.params.vehicleID
        }).sort({ createdAt: -1 });

        if (!latest) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vehicle telemetry retrieved successfully",
            data: latest
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

const updateTelemetry = async (req, res) => {
    try {
        if (!isMongoReady()) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid telemetry ID"
            });
        }

        const telemetry = await Telemetry.findById(req.params.id);

        if (!telemetry) {
            return res.status(404).json({
                success: false,
                message: "Telemetry not found"
            });
        }

        Object.assign(telemetry, req.body);

        const updatedTelemetry = await telemetry.save();

        return res.status(200).json({
            success: true,
            message: "Telemetry updated successfully",
            data: updatedTelemetry
        });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({
                success: false,
                message: getValidationMessage(error)
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteTelemetry = async (req, res) => {
    try {
        if (!isMongoReady()) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid telemetry ID"
            });
        }

        const telemetry = await Telemetry.findById(req.params.id);

        if (!telemetry) {
            return res.status(404).json({
                success: false,
                message: "Telemetry not found"
            });
        }

        await telemetry.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Telemetry deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getTelemetryStats = async (req, res) => {
    try {
        if (!isMongoReady()) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable"
            });
        }

        const stats = await Telemetry.aggregate([
            {
                $group: {
                    _id: null,
                    totalRecords: { $sum: 1 },
                    totalVehicles: { $addToSet: "$vehicleID" },
                    averageSpeed: { $avg: "$speed" },
                    maxSpeed: { $max: "$speed" },
                    minSpeed: { $min: "$speed" },
                    averageFuelLevel: { $avg: "$fuelLevel" },
                    maxEngineTemperature: { $max: "$engineTemperature" },
                    maxCoolantTemperature: { $max: "$coolantTemperature" },
                    minOilPressure: { $min: "$oilPressure" },
                    latestRecordTime: { $max: "$createdAt" }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalRecords: 1,
                    totalVehicles: { $size: "$totalVehicles" },
                    averageSpeed: 1,
                    maxSpeed: 1,
                    minSpeed: 1,
                    averageFuelLevel: 1,
                    maxEngineTemperature: 1,
                    maxCoolantTemperature: 1,
                    minOilPressure: 1,
                    latestRecordTime: 1
                }
            }
        ]);

        if (!stats[0]) {
            return res.status(200).json({
                success: true,
                message: "No telemetry data available",
                data: {
                    totalRecords: 0
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Telemetry stats retrieved successfully",
            data: stats[0]
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getLatestVehicles = async (req, res) => {
    try {

        const vehicles = await Telemetry.aggregate([
            {
                $sort: {
                    createdAt: -1
                }
            },
            {
                $group: {
                    _id: "$vehicleID",
                    latest: {
                        $first: "$$ROOT"
                    }
                }
            },
            {
                $replaceRoot: {
                    newRoot: "$latest"
                }
            },
            {
                $sort: {
                    vehicleID: 1
                }
            }
        ]);

        res.json({
            success: true,
            count: vehicles.length,
            data: vehicles
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

module.exports = {
    addTelemetry,
    getTelemetry,
    getTelemetryById,
    getLatestTelemetry,
    getLatestVehicles,
    getVehicleLatestTelemetry,
    updateTelemetry,
    deleteTelemetry,
    getTelemetryStats
};