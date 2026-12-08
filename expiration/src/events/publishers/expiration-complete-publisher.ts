import {
  Publisher,
  ExpirationCompleteEvent,
  Subjects,
} from "@mh01tickets/common";

export class ExpirationCompletePublisher extends Publisher<ExpirationCompleteEvent> {
  readonly subject = Subjects.ExpirationComplete;
}
