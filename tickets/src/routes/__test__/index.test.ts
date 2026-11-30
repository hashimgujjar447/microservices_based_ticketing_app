import request from "supertest";
import { app } from "../../app";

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
});
