import { TicketCreatedEvent, Publisher, Subjects } from "@mh01tickets/common";

export class TicketCreatedPublisher extends Publisher<TicketCreatedEvent> {
  readonly subject = Subjects.TicketCreated;
}
