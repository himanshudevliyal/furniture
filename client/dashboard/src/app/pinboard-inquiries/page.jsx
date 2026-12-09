import PageContainer from "@/components/layout/page-container";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { searchParamsCache, serialize } from "@/lib/searchparams";
import { Suspense } from "react";
import PinboardInquiryTableActions from "@/features/pinboard-inquiries/components/table/pinboard-inquiry-table-actions";
import PinboardInquiriesListing from "@/features/pinboard-inquiries/components/pinboard-inquiries-listing";

export const metadata = {
  title: "Pinboard Inquiries",
};

export default async function PinboardInquiriesPage({ searchParams }) {
  searchParamsCache.parse(await searchParams);
  const key = serialize({ ...(await searchParams) });

  return (
    <PageContainer
      pageTitle={"Pinboard Inquiries"}
      pageDescription={"View and manage pinboard inquiries submitted by customers."}
      scrollable={false}
    >
      <PinboardInquiryTableActions />
      <Suspense
        key={key}
        fallback={<DataTableSkeleton columnCount={8} rowCount={10} />}
      >
        <PinboardInquiriesListing />
      </Suspense>
    </PageContainer>
  );
}
