import { TicketUpdatedEvent, Publisher, Subjects } from "@mh01tickets/common";

export class TicketUpdatePublisher extends Publisher<TicketUpdatedEvent> {
  readonly subject = Subjects.TicketUpdated;
}
