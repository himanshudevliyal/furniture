"use strict";
import table from "../../db/models.js";
import { StatusCodes } from "http-status-codes";
import {
  pinboardInquirySchema,
  pinboardInquiryUpdateSchema,
} from "../../validation-schema/pinboard-inquiry-schema.js";
import { notifyForm } from "../../services/form-mail.js";

const notFound = (res) =>
  res
    .code(StatusCodes.NOT_FOUND)
    .send({ status: false, message: "Pinboard inquiry not found!" });

const create = async (req, res) => {
  try {
    req.body = pinboardInquirySchema.parse(req.body);
    const v = req.body;

    const record = await table.PinboardInquiryModel.create(req);

    const list = v.items
      .map(
        (i, n) =>
          `${n + 1}. ${i.title} (${i.type})${i.note ? `\n   Note: ${i.note}` : ""}`,
      )
      .join("\n");

    notifyForm({
      form: "Pinboard Inquiry",
      summary: `${v.project_name} - ${v.full_name}`,
      replyTo: v.email,
      rows: [
        ["Project", v.project_name],
        ["Name", v.full_name],
        ["Company", v.company_name],
        ["Email", v.email],
        ["Phone", v.contact_number],
        ["City", v.city],
        ["State", v.state],
        ["Pinned items", list],
        ["Message", v.message],
      ],
      ack: {
        message: `Hi ${v.full_name}, thank you for sharing your pinboard "${v.project_name}". Our team will get back to you shortly with a tailored quote.`,
        rows: [["Pinned items", list]],
      },
    });

    res
      .code(StatusCodes.CREATED)
      .send({ status: true, message: "Pinboard submitted.", data: record });
  } catch (error) {
    throw error;
  }
};

const get = async (req, res) => {
  try {
    const data = await table.PinboardInquiryModel.get(req);
    res.code(StatusCodes.OK).send({ status: true, data });
  } catch (error) {
    throw error;
  }
};

const getById = async (req, res) => {
  try {
    const record = await table.PinboardInquiryModel.getById(req);
    if (!record) return notFound(res);

    // Show each pinned product with its CURRENT name/photo when it still
    // exists; keep what the visitor saw when it was pinned otherwise.
    const items = await Promise.all(
      (record.items || []).map(async (item) => {
        if (item.type !== "product" || !item.product_id) return item;
        const product = await table.ProductModel.getById(0, item.product_id);
        return product
          ? {
              ...item,
              title: product.title ?? item.title,
              slug: product.slug ?? null,
              thumbnail: product.thumbnail ?? null,
              exists: true,
            }
          : { ...item, exists: false };
      }),
    );

    res.code(StatusCodes.OK).send({ status: true, data: { ...record, items } });
  } catch (error) {
    throw error;
  }
};

const updateStatus = async (req, res) => {
  try {
    const record = await table.PinboardInquiryModel.getById(req);
    if (!record) return notFound(res);

    const allowed = ["pending", "contacted", "closed"];
    if (!allowed.includes(req.body.status)) {
      return res.code(StatusCodes.BAD_REQUEST).send({
        status: false,
        message: `status must be one of: ${allowed.join(", ")}`,
      });
    }

    await table.PinboardInquiryModel.update(req);
    res.code(StatusCodes.OK).send({ status: true, message: "Status updated." });
  } catch (error) {
    throw error;
  }
};

const update = async (req, res) => {
  try {
    const record = await table.PinboardInquiryModel.getById(req);
    if (!record) return notFound(res);

    req.body = pinboardInquiryUpdateSchema.parse(req.body);

    await table.PinboardInquiryModel.update(req);
    res.code(StatusCodes.OK).send({ status: true, message: "Pinboard inquiry updated." });
  } catch (error) {
    throw error;
  }
};

const deleteById = async (req, res) => {
  try {
    const record = await table.PinboardInquiryModel.getById(req);
    if (!record) return notFound(res);

    await table.PinboardInquiryModel.deleteById(req);
    res.code(StatusCodes.OK).send({ status: true, message: "Pinboard inquiry deleted." });
  } catch (error) {
    throw error;
  }
};

export default { create, get, getById, update, updateStatus, deleteById };
