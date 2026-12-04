import { Listener } from "./base-listener.js";
import { type Message } from "node-nats-streaming";
import { type TicketCreatedEvent } from "./ticket-created-event.js";
import { Subjects } from "./subjects.js";

export class TicketCreatedListener extends Listener<TicketCreatedEvent> {
  readonly subject = Subjects.TicketCreated;
  queueGroupName = "payments-service";

  onMessage(data: TicketCreatedEvent["data"], msg: Message): void {
    console.log("Event data!", data);

    msg.ack();
  }
}
