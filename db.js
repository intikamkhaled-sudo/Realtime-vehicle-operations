const dns = require("dns");
const mongoose = require("mongoose");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

mongoose.set("bufferCommands", false);

const connectDB = async () => {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
        try {
            await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 20000,
                connectTimeoutMS: 20000,
                socketTimeoutMS: 60000,
                retryWrites: true,
                family: 4
            });

            console.log("MongoDB Connected Successfully");
            return;
        } catch (error) {
            console.error(`MongoDB connection attempt ${attempt}/3 failed.`);
            console.error("Name:", error.name);
            console.error("Message:", error.message);

            if (attempt === 3) {
                console.error(error);
                throw error;
            }

            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
    }
};

module.exports = connectDB;