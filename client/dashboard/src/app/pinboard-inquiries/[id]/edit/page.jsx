import PageContainer from "@/components/layout/page-container";
import PinboardInquiryEditForm from "@/features/pinboard-inquiries/components/pinboard-inquiry-edit-form";

export const metadata = {
  title: "Edit Pinboard Inquiry",
};

export default async function PinboardInquiryEditFormPage({ params }) {
  const { id } = await params;

  return (
    <PageContainer
      pageTitle="Edit Pinboard Inquiry"
      pageDescription="Update the details. You will be asked to confirm before saving."
    >
      <PinboardInquiryEditForm id={id} />
    </PageContainer>
  );
}
