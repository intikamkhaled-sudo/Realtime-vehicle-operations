const mqtt = require("mqtt");

// ==========================================
// MQTT Configuration
// ==========================================

const MQTT_HOST =
    process.env.MQTT_HOST ||
    "mqtts://6ab23018c3d44df2aa1ac94dc1720848.s1.eu.hivemq.cloud:8883";

const MQTT_USERNAME =
    process.env.MQTT_USERNAME || "vsd";

const MQTT_PASSWORD =
    process.env.MQTT_PASSWORD || "12345kha";

const MQTT_TOPIC =
    process.env.MQTT_TOPIC || "vehicle/telemetry";

// ==========================================

const client = mqtt.connect(MQTT_HOST, {

    username: MQTT_USERNAME,

    password: MQTT_PASSWORD,

    reconnectPeriod: 5000,

    clean: true

});

// ==========================================
// Vehicles
// ==========================================

const vehicles = [

    {
        id: "CAR_01",
        lat: 30.0444,
        lng: 31.2357,
        odometer: 15230
    },

    {
        id: "CAR_02",
        lat: 30.0500,
        lng: 31.2400,
        odometer: 20155
    },

    {
        id: "CAR_03",
        lat: 30.0600,
        lng: 31.2200,
        odometer: 11400
    },

    {
        id: "CAR_04",
        lat: 30.0700,
        lng: 31.2600,
        odometer: 9800
    },

    {
        id: "CAR_05",
        lat: 30.0800,
        lng: 31.2100,
        odometer: 28750
    }

];

// ==========================================

function random(min, max) {

    return Math.random() * (max - min) + min;

}

function clamp(value, min, max) {

    return Math.max(min, Math.min(max, value));

}

function gearFor(speed) {

    if (speed === 0) return "N";
    if (speed < 20) return "1";
    if (speed < 40) return "2";
    if (speed < 60) return "3";
    if (speed < 80) return "4";
    if (speed < 100) return "5";
    return "6";

}

// ==========================================

client.on("connect", () => {

    console.log("🚗 Publisher Connected");

    setInterval(() => {

        vehicles.forEach(vehicle => {

            // حركة بسيطة

            vehicle.lat += (Math.random() - 0.5) * 0.001;

            vehicle.lng += (Math.random() - 0.5) * 0.001;

            const speed = Math.round(random(0, 120));

            const rpm =
                speed === 0
                    ? Math.round(random(700, 900))
                    : Math.round(random(1500, 4500));

            const fuelLevel =
                clamp(random(15, 100), 0, 100);

            const fuelConsumption =
                Number(random(5, 12).toFixed(2));

            const engineTemperature =
                Number(random(80, 98).toFixed(1));

            const coolantTemperature =
                Number(random(70, 92).toFixed(1));

            const oilPressure =
                Number(random(2.0, 5.5).toFixed(2));

            const engineLoad =
                Math.round(random(20, 95));

            const throttlePosition =
                Math.round(random(10, 90));

            const gear = gearFor(speed);

            vehicle.odometer += speed / 3600;

            const tripDistance =
                Number(random(1, 35).toFixed(2));

            const payload = {

                vehicleID: vehicle.id,

                speed,

                rpm,

                fuelLevel,

                fuelConsumption,

                engineTemperature,

                coolantTemperature,

                oilPressure,

                engineLoad,

                throttlePosition,

                gear,

                tripDistance,

                odometer: Number(vehicle.odometer.toFixed(1)),

                latitude: Number(vehicle.lat.toFixed(6)),

                longitude: Number(vehicle.lng.toFixed(6)),

                gpsStatus: "FIX"

            };

            client.publish(

                MQTT_TOPIC,

                JSON.stringify(payload)

            );

            console.log(payload);

        });

    }, 3000);

});

// ==========================================

client.on("error", err => {

    console.log("Publisher Error:", err.message);

});