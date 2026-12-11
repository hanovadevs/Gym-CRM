"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, type ReactNode } from "react";

export function FilterForm({
  action,
  className,
  children,
  keep = [],
  datePresets = [],
}: {
  action: string;
  className?: string;
  children: ReactNode;
  /** URL state that identifies the current workspace or view. */
  keep?: string[];
  datePresets?: { label: string; from: string; to: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const retained = new Set(["organizationId", ...keep]);
  const reset = new URLSearchParams();
  let hasFilters = false;
  for (const [name, value] of params) {
    if (retained.has(name)) reset.append(name, value);
    else if (value) hasFilters = true;
  }
  const resetHref = action + (reset.size ? "?" + reset : "");

  return (
    <div className="filter-region">
      <form
        key={pathname + "?" + params}
        action={action}
        method="get"
        className={["filter-form", className].filter(Boolean).join(" ")}
        aria-label="Filters"
        aria-busy={pending}
        onInput={(event) => {
          event.currentTarget
            .querySelector<HTMLInputElement>('input[name="to"][type="date"]')
            ?.setCustomValidity("");
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const data = new FormData(event.currentTarget);
          const from = data.get("from");
          const to = data.get("to");
          const through = event.currentTarget.querySelector<HTMLInputElement>(
            'input[name="to"][type="date"]',
          );
          if (
            through &&
            typeof from === "string" &&
            from &&
            typeof to === "string" &&
            to &&
            from > to
          ) {
            through.setCustomValidity(
              "Choose an end date on or after the start date.",
            );
            through.reportValidity();
            return;
          }
          const query = new URLSearchParams();
          for (const [name, value] of data) {
            if (typeof value === "string" && value.trim())
              query.append(name, value.trim());
          }
          startTransition(() =>
            router.push(action + (query.size ? "?" + query : ""), {
              scroll: false,
            }),
          );
        }}
      >
        {children}
        {datePresets.length ? (
          <div
            className="filter-presets"
            role="group"
            aria-label="Date presets"
          >
            {datePresets.map(({ label, from, to }) => (
              <button
                key={label}
                type="button"
                disabled={pending}
                onClick={(event) => {
                  const form = event.currentTarget.form;
                  const start = form?.elements.namedItem("from");
                  const end = form?.elements.namedItem("to");
                  if (
                    start instanceof HTMLInputElement &&
                    end instanceof HTMLInputElement
                  ) {
                    start.value = from;
                    end.value = to;
                    end.setCustomValidity("");
                    form?.requestSubmit();
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </form>
      {hasFilters || pending ? (
        <div className="filter-feedback">
          {hasFilters ? (
            <Link href={resetHref} scroll={false}>
              Reset filters
            </Link>
          ) : null}
          <span aria-live="polite">{pending ? "Updating results…" : ""}</span>
        </div>
      ) : null}
    </div>
  );
}
