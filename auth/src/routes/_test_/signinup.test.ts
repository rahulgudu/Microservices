import request from "supertest";
import { app } from "../../app.js";

it("returns a 201 on successful siginup", async () => {
  return request(app)
    .post("/api/users/signup")
    .send({
      email: "test@test.com",
      password: "password",
    })
    .expect(201);
});

it("returns a 400 with invalid email", async () => {
  return request(app)
    .post("/api/users/signup")
    .send({
      email: "test",
      password: "password",
    })
    .expect(400);
});


it("returns a 400 with invalid password", async () => {
  return request(app)
    .post("/api/users/signup")
    .send({
      email: "test",
      password: "p",
    })
    .expect(400);
});


it("returns a 400 with missing email and  password", async () => {
  return request(app)
    .post("/api/users/signup")
    .send({})
    .expect(400);
});