import { Publisher, OrderCancelledEvent, Subjects } from "@mh01tickets/common";

export class OrderCancelledPublisher extends Publisher<OrderCancelledEvent> {
  readonly subject = Subjects.OrderCancelled;
}
