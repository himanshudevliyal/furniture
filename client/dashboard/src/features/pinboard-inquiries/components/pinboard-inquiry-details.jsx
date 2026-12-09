"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { DeleteDialog } from "@/components/ui/delete-dialog";
import { useDeletePinboardInquiry } from "@/hooks/use-pinboard-inquiries";
import PinboardInquiryView from "./pinboard-inquiry-view";

export default function PinboardInquiryDetails({ id }) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const deleteMutation = useDeletePinboardInquiry(id, () =>
    router.push("/pinboard-inquiries?page=1&limit=10"),
  );

  return (
    <div className="max-w-3xl">
      <PinboardInquiryView
        id={id}
        onDelete={() => setIsDeleteOpen(true)}
        isDeleting={deleteMutation.isPending}
      />

      <DeleteDialog
        deleteMutation={deleteMutation}
        isOpen={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
      />
    </div>
  );
}
