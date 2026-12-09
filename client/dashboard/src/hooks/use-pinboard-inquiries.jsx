import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPinboardInquiries,
  fetchPinboardInquiry,
  updatePinboardInquiryStatus,
  updatePinboardInquiry,
  deletePinboardInquiry,
} from "@/services/pinboard-inquiry-service";

export const usePinboardInquiries = (searchParams = "") => {
  return useQuery({
    queryKey: ["pinboard-inquiries", searchParams],
    queryFn: () => fetchPinboardInquiries(searchParams),
  });
};

export const usePinboardInquiry = (id) => {
  return useQuery({
    queryKey: ["pinboard-inquiries", id],
    queryFn: () => fetchPinboardInquiry(id),
    enabled: !!id,
  });
};

export const useUpdatePinboardInquiryStatus = (id, callback) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["pinboard-inquiries", id],
    mutationFn: (status) => updatePinboardInquiryStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pinboard-inquiries"] });
      callback?.();
    },
  });
};

export const useDeletePinboardInquiry = (id, callback) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["pinboard-inquiries", id],
    mutationFn: () => deletePinboardInquiry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pinboard-inquiries"] });
      callback?.();
    },
  });
};

export const useUpdatePinboardInquiry = (id, callback) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["pinboard-inquiries", id],
    mutationFn: (data) => updatePinboardInquiry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pinboard-inquiries"] });
      callback?.();
    },
  });
};
