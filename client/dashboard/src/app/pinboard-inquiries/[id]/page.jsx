import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";

import PageContainer from "@/components/layout/page-container";
import { buttonVariants } from "@/components/ui/button";
import PinboardInquiryDetails from "@/features/pinboard-inquiries/components/pinboard-inquiry-details";

export const metadata = {
  title: "Pinboard Inquiry",
};

export default async function PinboardInquiryDetailsPage({ params }) {
  const { id } = await params;

  return (
    <PageContainer
      pageTitle="Pinboard Inquiry"
      pageDescription="Full details of this pinboard inquiry."
      pageHeaderAction={
        <div className="flex gap-2">
          <Link
            href="/pinboard-inquiries?page=1&limit=10"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft /> Back
          </Link>
          <Link
            href={`/pinboard-inquiries/${id}/edit`}
            className={buttonVariants({ size: "sm" })}
          >
            <Pencil /> Edit
          </Link>
        </div>
      }
    >
      <PinboardInquiryDetails id={id} />
    </PageContainer>
  );
}
