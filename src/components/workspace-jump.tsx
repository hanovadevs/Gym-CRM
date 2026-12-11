"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Drawer } from "./ui/primitives";
import {
  workspaceHref,
  workspaceItems,
  type WorkspacePermissions,
} from "./workspace-navigation";

const keywords: Record<string, string> = {
  Dashboard: "overview activity",
  Members: "people registration contacts profiles",
  Payments: "invoices receipts balances collections billing",
  Plans: "memberships pricing renewal",
  Attendance: "visits check in check out",
  Enquiries: "leads prospects trials follow ups",
  Reports: "analytics export reconciliation",
  Employees: "staff payroll salaries",
  Classes: "timetable bookings schedule",
  Trainers: "coaches personal training",
  "Member fees": "monthly subscriptions reminders",
};

export function WorkspaceJump({
  organizationId,
  ...permissions
}: WorkspacePermissions & { organizationId: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const branch = useSearchParams().get("branchId");
  const items = workspaceItems(permissions);
  if (permissions.canManageSettings)
    items.push({ name: "Settings", page: "settings", href: "/settings" });

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.key.toLowerCase() !== "k" ||
        document.querySelector("dialog[open]")
      )
        return;
      event.preventDefault();
      trigger.current?.focus();
      setSearch("");
      setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const words = search.toLowerCase().trim().split(/\s+/);
  const results = items.filter(({ name }) => {
    const haystack = (name + " " + (keywords[name] ?? "")).toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
  const href = (path: string) => workspaceHref(path, organizationId, branch);

  return (
    <>
      <button
        type="button"
        className="workspace-jump"
        aria-label="Find a section"
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
        ref={trigger}
        onClick={() => {
          setSearch("");
          setOpen(true);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
        <span>Find a section</span>
      </button>
      {open ? (
        <Drawer
          title="Find a section"
          className="workspace-jump-drawer"
          initialFocus={input}
          onClose={() => setOpen(false)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!results[0]) return;
              setOpen(false);
              router.push(href(results[0].href));
            }}
          >
            <label className="field">
              Search workspace sections
              <input
                ref={input}
                type="search"
                value={search}
                maxLength={80}
                placeholder="Try invoices, visits or trials"
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Escape" &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    setOpen(false);
                  }
                }}
              />
            </label>
          </form>
          <p className="jump-count" role="status">
            {results.length
              ? `${results.length} matching ${results.length === 1 ? "section" : "sections"}`
              : "No matching sections. Try a different keyword."}
          </p>
          {results.length ? (
            <nav className="jump-results" aria-label="Matching sections">
              {results.map((item) => (
                <Link
                  key={item.href}
                  href={href(item.href)}
                  onNavigate={() => setOpen(false)}
                >
                  {item.name}
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </nav>
          ) : null}
        </Drawer>
      ) : null}
    </>
  );
}
