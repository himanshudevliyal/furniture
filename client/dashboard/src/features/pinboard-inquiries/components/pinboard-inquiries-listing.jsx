"use client";

import ErrorMessage from "@/components/ui/error";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { columns } from "./table/columns";
import {
  usePinboardInquiries,
  useDeletePinboardInquiry,
} from "@/hooks/use-pinboard-inquiries";

export default function PinboardInquiriesListing() {
  const [isModal, setIsModal] = useState(false);
  const [id, setId] = useState("");

  const searchParams = useSearchParams();
  const searchParamsStr = searchParams.toString();

  const openModal = (type) => {
    if (type === "delete") return setIsModal(true);
  };

  const { data, isLoading, isError, error } =
    usePinboardInquiries(searchParamsStr);
  const deleteMutation = useDeletePinboardInquiry(id, () =>
    setIsModal(false),
  );

  if (isLoading) return <DataTableSkeleton columnCount={8} rowCount={10} />;
  if (isError) return <ErrorMessage error={error} />;

  return (
    <>
      <DataTable
        columns={columns(openModal, setId)}
        data={data?.pinboard_inquiries ?? []}
        totalItems={data?.total}
      />

      <DeleteDialog
        deleteMutation={deleteMutation}
        isOpen={isModal}
        setIsOpen={setIsModal}
      />
    </>
  );
}
