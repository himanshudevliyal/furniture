import { BreadcrumbBanner } from "@/components/breadcrumb";
import Heading from "@/components/layout/heading";
import { Section } from "@/components/layout/section";
import { resourceGroups } from "@/lib/resources";
import ResourceLibrary from "@/components/flipbook/resource-library";

export const metadata = {
  title: "Resources",
  description:
    "Download Natraj Office Furniture catalogues, photo books, installation guides and the color swatch.",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  return (
    <>
      <BreadcrumbBanner
        backgroundImage="/img/banners/resources.webp"
        title="Resources"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Resources", href: "/resources" },
        ]}
      />

      <Section className="bg-white">
        <Heading
          eyebrow="DOWNLOADS"
          heading="Resources"
          subheading="Catalogues, photo books, installation guides and finishes, ready to download."
          eyebrowClassName="justify-center"
          className="mx-auto max-w-4xl text-center"
        />

        {/* Cards open a lazy-loaded flipbook viewer */}
        <ResourceLibrary groups={resourceGroups} />
      </Section>
    </>
  );
}
