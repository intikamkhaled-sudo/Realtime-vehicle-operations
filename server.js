const dotenv = require("dotenv");
dotenv.config();
const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const telemetryRoutes = require("./routes/telemetryRoutes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});
app.set("io", io);
const logTelemetryRoutes = (router) => {
    const registeredRoutes = [];

    router.stack.forEach((layer) => {
        if (!layer.route) {
            return;
        }

        const methods = Object.keys(layer.route.methods)
            .filter((method) => ["get", "post", "put", "delete"].includes(method))
            .map((method) => method.toUpperCase());

        methods.forEach((method) => {
            registeredRoutes.push(`${method} /api/telemetry${layer.route.path}`);
        });
    });

    console.log("Registered telemetry endpoints:");
    registeredRoutes.forEach((route) => console.log(route));
};

app.use(cors());
app.use(express.json());

app.use("/api/telemetry", telemetryRoutes);
logTelemetryRoutes(telemetryRoutes);

app.get("/", (req, res) => {
    res.send("Vehicle Data System API is Running");
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();
        require("./mqttClient")(io);
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("MongoDB connection failed. Starting server without database access.");
        console.error(error.message);
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
};

startServer();