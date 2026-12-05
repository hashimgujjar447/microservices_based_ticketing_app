import { Ticket } from "../ticket";

it("implements optimistic concurrency control", async () => {
  const ticket = Ticket.build({
    title: "First ticket",
    price: 30,
    userId: "123",
  });

  await ticket.save();

  const firstInstance = await Ticket.findById(ticket._id);
  const secondInstance = await Ticket.findById(ticket._id);

  firstInstance!.set({ price: 20 });
  secondInstance!.set({ price: 15 });

  await firstInstance!.save();

  try {
    await secondInstance!.save();
  } catch (err) {
    return;
  }

  throw new Error("Should not reach this point");
});

it("increments the version number on multiple saves", async () => {
  const ticket = Ticket.build({
    title: "First ticket",
    price: 20,
    userId: "123",
  });

  await ticket.save();
  expect(ticket.version).toEqual(0);

  ticket.set({ price: 25 });
  await ticket.save();
  expect(ticket.version).toEqual(1);

  ticket.set({ price: 30 });
  await ticket.save();
  expect(ticket.version).toEqual(2);
});
