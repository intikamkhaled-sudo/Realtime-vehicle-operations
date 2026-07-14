const path = require("path");
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const { MongoClient } = require("mongodb");

const uri = process.env.MONGO_URI;

if (!uri) {
    console.error("MONGO_URI is not defined. Please check your .env file.");
    process.exit(1);
}

async function connectWithRetry(retries = 3, delayMs = 2000) {
    for (let attempt = 1; attempt <= retries; attempt += 1) {
        try {
            const client = new MongoClient(uri, {
                serverSelectionTimeoutMS: 15000,
                connectTimeoutMS: 15000,
                socketTimeoutMS: 45000,
                retryWrites: true,
                family: 4
            });

            await client.connect();

            console.log("✅ Connected Successfully!");

            const db = client.db("VehicleDataSystem");
            const collections = await db.listCollections().toArray();
            console.log(collections);

            await client.close();
            return;
        } catch (err) {
            console.log(`Attempt ${attempt}/${retries} failed.`);
            if (attempt === retries) {
                console.log("================================");
                console.log("NAME:", err.name);
                console.log("MESSAGE:", err.message);
                console.log("CAUSE:", err.cause);
                console.log(err);
                console.log("================================");
                throw err;
            }

            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }
}

connectWithRetry().catch(() => process.exit(1));