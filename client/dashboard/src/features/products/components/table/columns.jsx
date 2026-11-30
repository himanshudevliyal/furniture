"use client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DotsHorizontalIcon } from "@radix-ui/react-icons";

import { Button } from "@/components/ui/button";
import moment from "moment";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toastManager } from "@/components/ui/toast";
import { fetchProducts, updateProduct } from "@/services/product-service";

import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import config from "@/config";

// Only one move at a time, so quick double clicks can't write over each other
let reorderBusy = false;

const SELECT_FILTERS_MESSAGE = "Please select a Category and a Sub Category first.";

// The dashboard's working toast system (the sonner Toaster is switched off in
// app/layout.js, so sonner toasts never show)
const notify = (type, title, description) =>
  toastManager.add({ type, title, description });

// "Order" cell: up / down buttons. They move the product one step within the
// Category + Sub Category the table is filtered by (the same order the website
// uses). The first move numbers the whole list 1..n, after that only the two
// swapped products change.
function OrderButtons({ id }) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);

  const category = searchParams.get("category");
  const subCategory = searchParams.get("sub_category");
  // Moving only makes sense inside one sub category of one category
  const ready = !!(category && subCategory);

  const move = async (direction) => {
    if (!ready) {
      notify("warning", "Select filters first", SELECT_FILTERS_MESSAGE);
      return;
    }
    if (reorderBusy) return;

    reorderBusy = true;
    setBusy(true);
    try {
      const query = new URLSearchParams({
        category,
        sub_category: subCategory,
      }).toString();
      // Fresh, unpaginated list so the move also works across pages
      const data = await queryClient.fetchQuery({
        queryKey: ["products", query],
        queryFn: () => fetchProducts(query),
        staleTime: 0,
      });
      const list = [...(data?.products ?? [])];
      const from = list.findIndex((p) => p.id === id);
      const to = from + direction;
      if (from === -1) return;
      if (to < 0 || to >= list.length) {
        notify("info", direction < 0 ? "Already at the top." : "Already at the bottom.");
        return;
      }

      [list[from], list[to]] = [list[to], list[from]];
      const changes = list
        .map((p, i) => ({ id: p.id, order: i + 1, current: p.sort_order }))
        .filter((c) => c.current !== c.order);
      for (let i = 0; i < changes.length; i += 8) {
        await Promise.all(
          changes
            .slice(i, i + 8)
            .map((c) => updateProduct(c.id, { sort_order: c.order })),
        );
      }

      await queryClient.invalidateQueries({ queryKey: ["products"] });
      notify("success", "Order updated.");
    } catch (error) {
      notify(
        "error",
        "Failed to update order.",
        error?.response?.data?.message,
      );
    } finally {
      reorderBusy = false;
      setBusy(false);
    }
  };

  // Not disabled on purpose: the faded look says "not available yet", while
  // hover shows a tooltip and a click shows a toast asking for the filters.
  const btnClass = ready
    ? "size-8"
    : "size-8 cursor-not-allowed opacity-40 hover:bg-transparent";

  return (
    <div
      className="flex items-center gap-1"
      title={ready ? undefined : SELECT_FILTERS_MESSAGE}
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={btnClass}
        disabled={busy}
        aria-disabled={!ready}
        onClick={() => move(-1)}
        title={ready ? "Move up" : SELECT_FILTERS_MESSAGE}
        aria-label="Move up"
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={btnClass}
        disabled={busy}
        aria-disabled={!ready}
        onClick={() => move(1)}
        title={ready ? "Move down" : SELECT_FILTERS_MESSAGE}
        aria-label="Move down"
      >
        <ArrowDown className="size-4" />
      </Button>
    </div>
  );
}

export const columns = (openModal, setId, updateMutation) => [
  {
    accessorKey: "thumbnail",
    header: "Image",
    cell: ({ row }) => {
      const thumbnail = row.getValue("thumbnail");
      return thumbnail ? (
        <Image
          src={`${config.file_base}/${thumbnail}`}
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-md object-cover"
          unoptimized
        />
      ) : (
        <div className="bg-accent size-10 rounded-md" />
      );
    },
  },
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          size={"sm"}
        >
          Title <ArrowUpDown />
        </Button>
      );
    },
    cell: ({ row }) => {
      const title = row.getValue("title");
      const slug = row.original.slug;
      return (
        // Opens the product on the live website (not the dashboard) in a new tab.
        <a
          href={`https://natrajfurniture.com/products/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline capitalize"
        >
          {title}
        </a>
      );
    },
  },
  {
    accessorKey: "category_title",
    header: "Category",
    cell: ({ row }) => row.getValue("category_title") || "-",
  },
  {
    accessorKey: "sub_category_title",
    header: "Subcategory",
    cell: ({ row }) => row.getValue("sub_category_title") || "-",
  },
  {
    // Position on the website within its category / sub category
    accessorKey: "sort_order",
    header: () => (
      <span title="Move a product up or down. Select a Category and a Sub Category first.">
        Order
      </span>
    ),
    cell: ({ row }) => <OrderButtons id={row.original.id} />,
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const id = row.original.id;
      const isActive = row.getValue("is_active");
      return (
        <div className="flex items-center justify-start gap-2">
          <Switch
            checked={isActive}
            onCheckedChange={() => {
              setId(id);
              setTimeout(() =>
                updateMutation.mutate({ is_active: !isActive }),
              );
            }}
          />
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          size={"sm"}
        >
          Created on <ArrowUpDown />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div>{moment(row.getValue("created_at")).format("DD/MM/YYYY")}</div>
      );
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const id = row.original.id;
      const role = row.original.role;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <DotsHorizontalIcon className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Link href={`/products/${id}/edit`} className="w-full">
                Edit
              </Link>
            </DropdownMenuItem>
            {/* <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                setId(id);
                openModal("update-stock");
              }}
            >
              Update stock
            </DropdownMenuItem> */}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                setId(id);
                openModal("delete");
              }}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
