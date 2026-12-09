import http from "@/utils/http";
import { endpoints } from "@/utils/endpoints";

// Sends a visitor's pinboard to the team (public endpoint, no login, same
// reCAPTCHA rule as the cart inquiry). Payload:
// { project_name, full_name, company_name, email, contact_number, city,
//   state, message, recaptcha_token,
//   items: [{ type, product_id?, title, subtitle, image, href, note }] }
export const createPinboardInquiry = async (payload) => {
  const { data } = await http().post(endpoints.pinboardInquiries.getAll, payload);
  return data;
};
