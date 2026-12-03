import nats, { type Message } from "node-nats-streaming";
import { randomBytes } from "node:crypto";
console.clear();

const stan = nats.connect("ticketing", randomBytes(5).toString("hex"), {
  url: "http://localhost:4222",
});

stan.on("connect", () => {
  console.log("Listener connected to nats");

  stan.on("close", () => {
    console.log("NATS connection closed");
    process.exit();
  });

  const options = stan
    .subscriptionOptions()
    .setManualAckMode(true)
    .setDeliverAllAvailable()
    .setDurableName("accounting-service");

  const subscription = stan.subscribe(
    "ticket:created",
    "order-service-queue-group",
    options,
  );

  subscription.on("message", (msg: Message) => {
    console.log("Message received");
    const data = msg.getData();

    if (typeof data === "string") {
      console.log(`Received event #${msg.getSequence()} with data: ${data} `);
    }
    msg.ack();
  });
});

process.on("SIGINT", () => stan.close());
process.on("SIGTERM", () => stan.close());
