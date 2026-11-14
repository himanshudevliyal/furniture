import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";

import { BreadcrumbBanner } from "@/components/breadcrumb";
import CertificatesGallery from "@/components/certificates-gallery";
import CaseCategories from "@/components/home/case-categories";
import ProjectSupport from "@/components/home/project-support";
import Heading from "@/components/layout/heading";
import { Section } from "@/components/layout/section";
import { getProjectCategories } from "@/lib/projects";

export const metadata = {
  title: "Commercial Office Furniture Solutions",
  description:
    "Complete commercial office furniture solutions by Natraj: workspace planning, custom furniture design, workstations, partitions, seating and project delivery.",
  alternates: { canonical: "/solution" },
};

// Our product categories (same set as the homepage).
const PRODUCTS = [
  { title: "Office Desks", image: "/img/home-categories/office-desks.webp", href: "/categories/desk-and-table" },
  { title: "Adjustable Desk", image: "/img/hero/desk-and-table.webp", href: "/categories/desk-and-table" },
  { title: "Cubicles", image: "/img/home-categories/office-partitions.webp", href: "/categories/office-partitions" },
  { title: "Office Chair", image: "/img/home-categories/office-chair.webp", href: "/categories/seating" },
  { title: "Office Storage", image: "/img/home-categories/office-storage.webp", href: "/categories/office-storage" },
  { title: "Conference Tables", image: "/img/home-categories/conference-tables.webp", href: "/categories/desk-and-table#meeting-table" },
  { title: "Office Sofas", image: "/img/home-categories/office-sofas.webp", href: "/categories/soft-seating" },
  { title: "Accessories", image: "/img/home-categories/accessories.webp", href: "/categories/office-furniture-accessories" },
];

// Mosaic: photo tiles alternate with coloured stat tiles.
const FACTORY = [
  { image: "/img/why-choose/manufacturing.webp", alt: "Natraj factory floor" },
  { value: "25+", label: "Years of Experience", tone: "bg-[#e6e4c6]" },
  { image: "/img/quality/production-qc.webp", alt: "Production quality check" },
  { value: "1000+", label: "Workspaces Delivered", tone: "bg-[#a9cfa4]" },
  { value: "50+", label: "Furniture Solutions", tone: "bg-[#d9e8f3]" },
  { image: "/img/hero/workstations.jpg", alt: "Workstations" },
  { value: "100%", label: "Customization Support", tone: "bg-[#cfcfcf]" },
  { image: "/img/why-choose/delivery.webp", alt: "Installed workstations" },
  { image: "/img/why-choose/space-planning.webp", alt: "CAD space planning" },
  { value: "Complete", label: "Project support, brief to delivery", tone: "bg-[#e6e4c6]" },
  { image: "/img/quality/materials.webp", alt: "Quality materials" },
  { value: "3D", label: "Layouts and visuals before production", tone: "bg-[#cfcfcf]" },
];

const SUPPORT = [
  {
    tag: "Custom design",
    title: "Exclusive customization",
    text: "Our engineers develop products to your requirements and market demands. Testing and certification services are offered according to the project.",
    image: "/img/hero/office-furniture.jpg",
  },
  {
    tag: "Installation & support",
    title: "Delivery you can rely on",
    text: "Our own team handles packaging, delivery and on-site installation, with dependable after-sales service once your workspace is up and running.",
    image: "/img/why-choose/delivery.webp",
  },
  {
    tag: "Rigorous quality control",
    title: "Uncompromising quality",
    text: "We stand behind what we make. Every order is checked to meet the highest standards and exceed your expectations.",
    image: "/img/quality/production-qc.webp",
  },
];

const WHY = [
  { title: "Quality", text: "ISO 9001, 14001 and 45001 certified, with BIFMA and GREENGUARD compliant products. Premium materials and careful workmanship in every piece." },
  { title: "Premium Service", text: "A dedicated project team handles every enquiry quickly, from layout and quotation to delivery and after-sales support." },
  { title: "Sustainable Development", text: "Eco-friendly materials and energy-efficient processes keep our environmental impact low without compromising durability." },
];

const FAQS = [
  { q: "Are you a manufacturer or a trading company?", a: "We are a manufacturer. Every product is made in our own factory, so you get direct pricing and full control over quality." },
  { q: "What is the scale of your factory?", a: "Our in-house facility handles design, fabrication, finishing and assembly, with capacity for large workstation and fit-out projects." },
  { q: "What are your main products?", a: "Workstations, desks and tables, partitions, office chairs, soft seating, storage and accessories for commercial offices." },
  { q: "Do you provide CAD layouts and 3D renderings?", a: "Yes. Share your floor plan and headcount and we will prepare a space plan, 3D visuals and a BOQ-based quotation." },
];

// Site button style: orange pill, darker on hover, arrow nudges right.
const outlineBtn =
  "group inline-flex items-center gap-2 rounded-full border border-[#E87717] bg-[#E87717] px-6 py-3 type-button text-white transition-colors hover:border-[#C9620E] hover:bg-[#C9620E] md:px-7";

export default function SolutionPage() {
  return (
    <>
      <BreadcrumbBanner
        backgroundImage="/img/hero/office-furniture.jpg"
        title="Commercial Office Furniture Solutions"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solution", href: "/solution" },
        ]}
        height="h-[460px]"
      />

      {/* Intro + products */}
      <Section className="bg-white">
        <Heading
          heading="Our Categories"
          subheading="Commercial office furniture for corporate workplaces, coworking spaces, meeting rooms and reception areas. From product selection to manufacturing and project coordination, we help create practical, consistent and well-planned workspaces."
          className="mx-auto max-w-3xl text-center"
          subheadingClassName="text-neutral-500"
        />
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <li key={p.title}>
              <Link href={p.href} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-neutral-100">
                  <Image
                    src={p.image}
                    alt={p.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 text-center text-base text-neutral-800">{p.title}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/products" className={outlineBtn}>
            View All Products <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Section>

      {/* About + factory mosaic */}
      <section className="bg-[#f0f4ef]">
        <div className="container mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:px-0 lg:grid-cols-2">
          <div>
            <h2 className="type-title text-neutral-900">About us</h2>
            <p className="mt-5 type-lead text-neutral-600">
              Natraj is a leading manufacturer of office furniture with more than 25 years of
              experience. Our in-house factory covers design, fabrication, finishing and
              installation, so one team is accountable from the first layout to the last desk.
            </p>
            <p className="mt-4 type-lead text-neutral-600">
              Our engineers and project managers support you through planning, customization and
              delivery, with dependable lead times and after-sales service.
            </p>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-sm">
            <Image
              src="/img/about.jpg"
              alt="Natraj office furniture factory"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {FACTORY.map((item, i) =>
            item.image ? (
              <div key={i} className="relative aspect-[3/2]">
                <Image src={item.image} alt={item.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
              </div>
            ) : (
              <div key={i} className={`flex aspect-[3/2] flex-col justify-end p-5 sm:p-8 ${item.tone}`}>
                <p className="text-3xl font-normal leading-tight text-neutral-800 sm:text-4xl lg:text-5xl">{item.value}</p>
                <p className="mt-2 text-sm text-neutral-600 sm:text-base lg:text-lg">{item.label}</p>
              </div>
            ),
          )}
        </div>
      </section>

      <ProjectSupport />

      {/* Manufacturing support */}
      <Section className="bg-white">
        <Heading
          eyebrow="Manufacturing Support"
          heading="Your manufacturing partner"
          subheading="We take pride in crafting products to your specification. With an experienced team of engineers and comprehensive manufacturing facilities, we can deliver at the quality and scale your project needs."
          eyebrowClassName="justify-center"
          className="mx-auto max-w-3xl text-center"
          subheadingClassName="text-neutral-500"
        />
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {SUPPORT.map((s) => (
            <li key={s.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                <Image src={s.image} alt={s.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-primary">{s.tag}</p>
              <h3 className="mt-2 text-xl font-medium text-neutral-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{s.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/contact#enquiry" className={outlineBtn}>
            Contact Us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Section>

      {/* Why Natraj */}
      <Section className="bg-[#f7f6ec]">
        <Heading
          heading="Why Natraj?"
          subheading="We put quality first, meeting global standards with strict checks on performance and safety. Round-the-clock service and sustainable practice earn lasting trust."
          className="mx-auto max-w-3xl text-center"
          subheadingClassName="text-neutral-500"
        />
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {WHY.map((w, i) => (
            <li key={w.title} className="text-center">
              <span className="text-5xl font-light text-primary/60">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-medium text-neutral-900">{w.title}</h3>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-neutral-600">{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <CertificatesGallery />
      <CaseCategories categories={getProjectCategories()} />

      {/* FAQ */}
      <Section className="bg-white">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_2fr]">
          <Heading heading="FAQ" subheading="Common questions from project buyers." subheadingClassName="text-neutral-500" />
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {FAQS.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-neutral-900">
                  {f.q}
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
