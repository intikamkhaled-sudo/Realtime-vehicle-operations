import mqtt from "mqtt";

const client = mqtt.connect(
  "wss://6ab23018c3d44df2aa1ac94dc1720848.s1.eu.hivemq.cloud:8884/mqtt",
  {
    username: "vsd",
    password: "12345kha",
    reconnectPeriod: 1000,
  }
);

client.on("connect", () => {
  console.log("✅ Connected to HiveMQ");
});

client.on("error", (err) => {
  console.log(err);
});

export default client;