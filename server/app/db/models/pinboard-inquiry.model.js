"use strict";
import constants from "../../lib/constants/index.js";
import { DataTypes, QueryTypes } from "sequelize";

let PinboardInquiryModel = null;

const init = async (sequelize) => {
  PinboardInquiryModel = sequelize.define(
    constants.models.PINBOARD_INQUIRY_TABLE,
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      project_name: { type: DataTypes.STRING, allowNull: false },
      full_name: { type: DataTypes.STRING, allowNull: false },
      company_name: { type: DataTypes.STRING, allowNull: true },
      email: { type: DataTypes.STRING, allowNull: false },
      contact_number: { type: DataTypes.STRING, allowNull: false },
      city: { type: DataTypes.STRING, allowNull: false },
      state: { type: DataTypes.STRING, allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: true },
      // [{ type: "product"|"project", product_id?, title, subtitle, image, href, note }]
      items: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending", // pending | contacted | closed
      },
    },
    {
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["email"] }, { fields: ["status"] }],
    },
  );

  return PinboardInquiryModel;
};

const create = async (req) => {
  const b = req.body;
  const data = await PinboardInquiryModel.create({
    project_name: b.project_name,
    full_name: b.full_name ?? "",
    company_name: b.company_name,
    email: b.email,
    contact_number: b.contact_number,
    city: b.city ?? "",
    state: b.state ?? "",
    message: b.message,
    items: b.items,
  });

  return data.dataValues;
};

const get = async (req) => {
  const whereConditions = [];
  const queryParams = {};

  const search = req.query.search || req.query.q;
  if (search) {
    whereConditions.push(`
      (
        pb.project_name ILIKE :search
        OR pb.full_name ILIKE :search
        OR pb.company_name ILIKE :search
        OR pb.email ILIKE :search
        OR pb.contact_number ILIKE :search
        OR pb.city ILIKE :search
        OR pb.state ILIKE :search
      )
    `);
    queryParams.search = `%${search}%`;
  }

  if (req.query.status) {
    whereConditions.push(`pb.status = :status`);
    queryParams.status = req.query.status;
  }

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const whereClause = whereConditions.length
    ? `WHERE ${whereConditions.join(" AND ")}`
    : "";

  const query = `
    SELECT pb.*
    FROM ${constants.models.PINBOARD_INQUIRY_TABLE} pb
    ${whereClause}
    ORDER BY pb.created_at DESC
    LIMIT :limit OFFSET :offset
  `;

  const countQuery = `
    SELECT COUNT(pb.id)::integer AS total
    FROM ${constants.models.PINBOARD_INQUIRY_TABLE} pb
    ${whereClause}
  `;

  const rows = await PinboardInquiryModel.sequelize.query(query, {
    replacements: { ...queryParams, limit, offset },
    type: QueryTypes.SELECT,
    raw: true,
  });

  const count = await PinboardInquiryModel.sequelize.query(countQuery, {
    replacements: queryParams,
    type: QueryTypes.SELECT,
    plain: true,
  });

  return {
    pinboard_inquiries: rows,
    total: count?.total || 0,
    page,
    limit,
  };
};

const getById = async (req, id) => {
  return await PinboardInquiryModel.findOne({
    where: { id: req?.params?.id || id },
    raw: true,
  });
};

// Only these can be edited by an admin (pinned items stay as submitted).
const EDITABLE_FIELDS = [
  "project_name",
  "full_name",
  "company_name",
  "email",
  "contact_number",
  "city",
  "state",
  "message",
  "status",
];

const update = async (req, id) => {
  const values = Object.fromEntries(
    EDITABLE_FIELDS.filter((key) => req.body[key] !== undefined).map((key) => [
      key,
      req.body[key],
    ]),
  );

  return await PinboardInquiryModel.update(values, {
    where: { id: req?.params?.id || id },
  });
};

const deleteById = async (req, id) => {
  return await PinboardInquiryModel.destroy({
    where: { id: req?.params?.id || id },
  });
};

export default {
  init: init,
  create: create,
  get: get,
  getById: getById,
  update: update,
  deleteById: deleteById,
};
