import nats from "node-nats-streaming";
import { randomBytes } from "node:crypto";
import { TicketCreatedPublisher } from "./events/ticket-created-publisher.js";
console.clear();

const stan = nats.connect("ticketing", "abc", {
  url: "http://localhost:4222",
});

stan.on("connect", async () => {
  console.log("Publisher connected to NATS");
  const data = {
    id: "123",
    title: "cert",
    price: 20,
  };

  const publisher = new TicketCreatedPublisher(stan);

  await publisher.publish(data);
});
