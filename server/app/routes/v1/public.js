"use strict";

import { categoryPublicRoutes } from "../../api/category/routes.js";
import { subCategoryPublicRoutes } from "../../api/sub-category/routes.js";
import { paymentPublicRoutes } from "../../api/payment/routes.js";
import { productPublicRoutes } from "../../api/product/routes.js";
import { queryPublicRoutes } from "../../api/query/routes.js";
import { productInquiryPublicRoutes } from "../../api/product-inquiry/routes.js";
import { pinboardInquiryPublicRoutes } from "../../api/pinboard-inquiry/routes.js";
import { projectQuotePublicRoutes } from "../../api/project-quote/routes.js";
import { appointmentPublicRoutes } from "../../api/appointment/routes.js";
import uploadFilesRoutes from "../../api/upload_files/routes.js";
import { blogPublicRoutes } from "../../api/blog/routes.js";
import { careerPublicRoutes } from "../../api/job/routes.js";

export default async function routes(fastify, options) {
  fastify.register(productPublicRoutes, { prefix: "products" });
  fastify.register(categoryPublicRoutes, { prefix: "categories" });
  fastify.register(subCategoryPublicRoutes, { prefix: "sub-categories" });
  fastify.register(queryPublicRoutes, { prefix: "queries" });
  fastify.register(productInquiryPublicRoutes, { prefix: "product-inquiries" });
  fastify.register(pinboardInquiryPublicRoutes, { prefix: "pinboard-inquiries" });
  fastify.register(projectQuotePublicRoutes, { prefix: "project-quotes" });
  fastify.register(appointmentPublicRoutes, { prefix: "appointments" });
  fastify.register(paymentPublicRoutes, { prefix: "payments" });
    fastify.register(uploadFilesRoutes, { prefix: "upload" });
    fastify.register(blogPublicRoutes, { prefix: "blogs" });
  fastify.register(careerPublicRoutes, { prefix: "careers" });

}
