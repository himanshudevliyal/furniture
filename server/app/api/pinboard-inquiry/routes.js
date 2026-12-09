"use strict";
import controller from "./controller.js";
import { requireRecaptcha } from "../../helpers/recaptcha.js";

// Admin (login required)
export default async function routes(fastify, options) {
  fastify.get("/", {}, controller.get);
  fastify.get("/:id", {}, controller.getById);
  fastify.put("/:id", {}, controller.update);
  fastify.put("/:id/status", {}, controller.updateStatus);
  fastify.delete("/:id", {}, controller.deleteById);
}

// Public: a visitor sends their pinboard (no login, reCAPTCHA like the cart inquiry)
export async function pinboardInquiryPublicRoutes(fastify, options) {
  fastify.post("/", { preHandler: requireRecaptcha }, controller.create);
}
