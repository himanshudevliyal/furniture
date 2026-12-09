"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Section } from "@/components/layout/section";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useCart } from "@/hooks/use-cart";
import PinButton from "@/components/pinboard/pin-button";
import { resolveFileUrl } from "@/utils/resolve-file-url";

function resolveImage(path) {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const base = (process.env.NEXT_PUBLIC_FILE_BASE ?? "").replace(/\/+$/, "");
  const clean = String(path).replace(/^\/+/, "");

  return `${base}/${clean}`;
}

export default function ProductDetail({ product }) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const autoplay = useMemo(
    () =>
      Autoplay({
        delay: 3500,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [],
  );

  if (!product) return null;

  const hero = product.hero ?? {};

  const heading = hero.heading ?? product.title ?? "Untitled product";

  const subheading = hero.subheading ?? "";

  const description =
    hero.descriptions?.filter(Boolean).join(" ") ??
    product.short_description ??
    "";

  const images = hero.images?.length ? hero.images : [];

  const breadcrumb = [
    product.category_title,
    product.sub_category_title,
  ]
    .filter(Boolean)
    .join(" / ");

  const cartProduct = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    image: images[0] || product.thumbnail,
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const increaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  const handleAddToCart = () => {
    addToCart(cartProduct, quantity);
  };

  return (
    <div className="bg-[#FBF1E7]">
      <Section className="pt-14 pb-10 sm:pt-16 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Product Information */}
          <div className="flex flex-col gap-4">
            {breadcrumb && (
              <p className="type-eyebrow text-neutral-500">
                {breadcrumb}
              </p>
            )}

            {/* type-title (max 40px) so long product names stay on 2–3 lines */}
            <h1 className="scroll-mt-24 type-title text-balance text-neutral-900">
              {heading}
            </h1>

            {subheading && (
              <p className="type-heading font-medium text-neutral-900">
                {subheading}
              </p>
            )}

            {description && (
              <p className="max-w-md type-lead text-neutral-500">
                {description}
              </p>
            )}

            {/* Cart Actions: one row from tablet up; on phones the Pinboard
                button drops below, as before. */}
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {/* Quantity */}
              <div className="flex h-12 shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center text-neutral-700 transition hover:text-neutral-900"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="w-6 text-center text-sm font-medium text-neutral-900">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center text-neutral-700 transition hover:text-neutral-900"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add To Cart */}
              <Button
                size="lg"
                onClick={handleAddToCart}
                className="h-12 flex-1 rounded-full bg-neutral-900 px-10 type-button uppercase text-white hover:bg-neutral-800 sm:w-48 sm:flex-none sm:px-6"
              >
                Add to cart
              </Button>
            </div>

            <PinButton
              variant="label"
              className="w-fit"
              item={{
                key: `product:${product.id}`,
                type: "product",
                title: product.title,
                subtitle: product.sub_category_title || product.category_title || "Product",
                image: resolveFileUrl(images[0] || product.thumbnail),
                href: `/products/${product.slug}`,
              }}
            />
            </div>
          </div>

          {/* Product Image Carousel */}
          <div className="w-full">
            {images.length > 0 ? (
              <Carousel
                opts={{
                  align: "start",
                  loop: images.length > 1,
                }}
                plugins={images.length > 1 ? [autoplay] : []}
                className="w-full"
              >
                <CarouselContent>
                  {images.map((img, index) => {
                    const imageSrc = resolveImage(img);

                    return (
                      <CarouselItem key={img ?? index}>
                        <div className="relative aspect-[4/3] w-full lg:aspect-square">
                          {imageSrc && (
                            <Image
                              src={imageSrc}
                              alt={`${heading} ${index + 1}`}
                              fill
                              sizes="(min-width: 1024px) 45vw, 100vw"
                              // scale-down: big photos fit the box, small ones stay at
                              // their real size instead of being stretched (blurry).
                              className="object-scale-down"
                              priority={index === 0}
                            />
                          )}
                        </div>
                      </CarouselItem>
                    );
                  })}
                </CarouselContent>
              </Carousel>
            ) : (
              <div className="relative aspect-[4/3] w-full lg:aspect-square" />
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}