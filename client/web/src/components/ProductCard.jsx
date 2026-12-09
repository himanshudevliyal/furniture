"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { resolveFileUrl } from "@/utils/resolve-file-url";
import PinButton from "@/components/pinboard/pin-button";

// Uploads are saved as "<timestamp>_<original-name>", so the same photo
// uploaded twice (thumbnail + hero) differs only by the timestamp prefix.
function baseFileName(path = "") {
  return path.split("/").pop().replace(/^\d+_/, "");
}

// Hover image = first Hero image that isn't the same photo as the thumbnail.
// Isse har product ke liye alag se second image upload nahi karni padti.
function getHoverImage(product) {
  const thumbName = baseFileName(product.thumbnail);
  const images = Array.isArray(product.hero?.images) ? product.hero.images : [];

  return images.find((img) => img && baseFileName(img) !== thumbName) ?? null;
}

export default function ProductCard({ product }) {
  // If the hover photo is missing on the server, drop the layer instead of
  // showing a broken image on hover.
  const [failedHover, setFailedHover] = useState(null);

  if (!product) return null;

  const imageSrc = resolveFileUrl(product.thumbnail);
  const hoverCandidate = imageSrc ? resolveFileUrl(getHoverImage(product)) : null;
  const hoverSrc = hoverCandidate !== failedHover ? hoverCandidate : null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="
        group flex flex-col bg-white
        border-b border-neutral-200 px-5 py-6
        transition-colors duration-500 ease-out hover:bg-neutral-50
        sm:border-r sm:px-6
        sm:[&:nth-child(2n)]:border-r-0
        lg:border-r
        lg:[&:nth-child(4n)]:border-r-0
      "
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
        <PinButton
          item={{
            key: `product:${product.id}`,
            type: "product",
            title: product.title,
            subtitle: product.sub_category_title || product.category_title || "Product",
            image: imageSrc,
            href: `/products/${product.slug}`,
          }}
          className="absolute right-3 top-3 z-10"
        />

        {imageSrc ? (
          <>
            <Image
              src={imageSrc}
              alt={product.title || "Product"}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 22vw"
              className="object-contain p-4 mix-blend-multiply"
            />

            {/* Second image (from the product's Hero section) — fades in on
                hover. It sits on an opaque layer in the card's own background
                colour, so it fully covers the thumbnail even when the photo
                has a transparent background (no double image), and the
                thumbnail stays underneath so there is no blank flash
                mid-crossfade. Short delay on hover-in avoids a flicker when
                the cursor just passes over the card. */}
            {hoverSrc && (
              <div
                aria-hidden
                className="absolute inset-0 bg-neutral-100 opacity-0 transition-opacity duration-500 ease-in-out group-hover:opacity-100 group-hover:delay-100 group-hover:duration-700 motion-reduce:transition-none"
              >
                <Image
                  src={hoverSrc}
                  onError={() => setFailedHover(hoverSrc)}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 22vw"
                  className="object-contain p-4 mix-blend-multiply"
                />
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center px-3 text-center text-xs font-medium text-neutral-500">
            {product.title}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-5 flex flex-1 flex-col">
        <h3 className="type-card-title text-neutral-900 transition-colors duration-500 ease-out group-hover:text-neutral-600">
          {product.title}
        </h3>

        <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] leading-[1.4] text-neutral-900">
          View product
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2}
          />
        </span>
      </div>
    </Link>
  );
}
