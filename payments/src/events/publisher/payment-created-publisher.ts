import { PaymentCreatedEvent, Publisher, Subjects } from "@mh01tickets/common";
export class PaymentCreatedPublisher extends Publisher<PaymentCreatedEvent> {
  readonly subject = Subjects.PaymentCreated;
}
