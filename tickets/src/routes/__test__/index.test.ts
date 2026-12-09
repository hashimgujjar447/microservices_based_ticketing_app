import request from "supertest";
import mongoose from "mongoose";
import { app } from "../../app";
import { Ticket } from "../../models/ticket";

it("Can fetch list of tickets", async () => {
  const title = "concert";
  const price = 20;
  await request(app)
    .post("/api/tickets")
    .set("Cookie", global.signin())
    .send({
      title,
      price,
    })
    .expect(201);
  await request(app)
    .post("/api/tickets")
    .set("Cookie", global.signin())
    .send({
      title: "match",
      price,
    })
    .expect(201);

  const response = await request(app).get("/api/tickets").send().expect(200);
  expect(response.body.length).toEqual(2);
});

it("Does not return reserved tickets", async () => {
  const reservedResponse = await request(app)
    .post("/api/tickets")
    .set("Cookie", global.signin())
    .send({ title: "reserved", price: 20 })
    .expect(201);

  await request(app)
    .post("/api/tickets")
    .set("Cookie", global.signin())
    .send({ title: "available", price: 30 })
    .expect(201);

  const reservedTicket = await Ticket.findById(reservedResponse.body.id);
  reservedTicket!.set({ orderId: new mongoose.Types.ObjectId().toHexString() });
  await reservedTicket!.save();

  const response = await request(app).get("/api/tickets").send().expect(200);
  expect(response.body.length).toEqual(1);
  expect(response.body[0].title).toEqual("available");
});
