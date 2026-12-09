import { endpoints } from "@/utils/endpoints";
import http from "@/utils/http";

export const fetchPinboardInquiries = async (searchParams) => {
  const { data } = await http().get(
    `${endpoints.pinboardInquiries.getAll}?${searchParams}`,
  );

  return data;
};

export const fetchPinboardInquiry = async (id) => {
  const { data } = await http().get(
    `${endpoints.pinboardInquiries.getAll}/${id}`,
  );

  return data;
};

export const updatePinboardInquiryStatus = async (id, status) => {
  return await http().put(
    `${endpoints.pinboardInquiries.getAll}/${id}/status`,
    { status },
  );
};

export const deletePinboardInquiry = async (id) => {
  return await http().delete(`${endpoints.pinboardInquiries.getAll}/${id}`);
};

export const updatePinboardInquiry = async (id, data) => {
  return await http().put(`${endpoints.pinboardInquiries.getAll}/${id}`, data);
};
