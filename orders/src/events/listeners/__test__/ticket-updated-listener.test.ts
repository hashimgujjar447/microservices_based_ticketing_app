import { Message } from "node-nats-streaming";
import mongoose from "mongoose";
import { TicketUpdatedEvent } from "@mh01tickets/common";
import { TicketUpdatedListener } from "../ticket-updated-listener";
import { natsWrapper } from "../../../nats-wrapper";
import { Ticket } from "../../../models/ticket";

const setup = async () => {
  const listener = new TicketUpdatedListener(natsWrapper.client);

  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: "concert",
    price: 20,
  });
  await ticket.save();

  const data: TicketUpdatedEvent["data"] = {
    id: ticket._id.toString(),
    version: ticket.version + 1,
    title: "new concert",
    price: 999,
    userId: new mongoose.Types.ObjectId().toHexString(),
  };

  // @ts-ignore
  const msg: Message = {
    ack: jest.fn(),
  };

  return { msg, data, ticket, listener };
};

it("finds, updates, and saves a ticket", async () => {
  const { msg, data, ticket, listener } = await setup();

  await listener.onMessage(data, msg);

  const updatedTicket = await Ticket.findById(ticket._id);

  expect(updatedTicket).toBeDefined();
  expect(updatedTicket!.title).toEqual(data.title);
  expect(updatedTicket!.price).toEqual(data.price);
  expect(updatedTicket!.version).toEqual(data.version);
});

it("acks the message", async () => {
  const { msg, data, listener } = await setup();

  await listener.onMessage(data, msg);

  expect(msg.ack).toHaveBeenCalled();
});

it("does not call ack if the event has a skipped version number", async () => {
  const { msg, data, listener } = await setup();

  data.version = 10;

  await expect(listener.onMessage(data, msg)).rejects.toThrow(
    "Ticket not found",
  );

  expect(msg.ack).not.toHaveBeenCalled();
});

it("does not call ack if the ticket does not exist", async () => {
  const { msg, data, listener } = await setup();

  data.id = new mongoose.Types.ObjectId().toHexString();

  await expect(listener.onMessage(data, msg)).rejects.toThrow(
    "Ticket not found",
  );

  expect(msg.ack).not.toHaveBeenCalled();
});

it("increments version even when title and price are unchanged", async () => {
  const { msg, ticket, listener } = await setup();

  await listener.onMessage(
    {
      id: ticket._id.toString(),
      version: 1,
      title: ticket.title,
      price: ticket.price,
      userId: "user-1",
    },
    msg,
  );

  await listener.onMessage(
    {
      id: ticket._id.toString(),
      version: 2,
      title: ticket.title,
      price: ticket.price,
      userId: "user-1",
    },
    msg,
  );

  const updatedTicket = await Ticket.findById(ticket._id);
  expect(updatedTicket!.version).toEqual(2);
  expect(msg.ack).toHaveBeenCalledTimes(2);
});
