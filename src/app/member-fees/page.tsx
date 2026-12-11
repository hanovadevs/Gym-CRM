import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getMemberFees } from "@/modules/member-fees";
import { FeesScreen } from "@/modules/member-fees/fees-screen";
import { AccessError } from "@/server/security/errors";
import { BusinessError } from "@/server/errors";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  let data;
  try {
    data = await getMemberFees().get(await headers(), await searchParams);
  } catch (error) {
    if (error instanceof AccessError || error instanceof BusinessError) {
      if (error.code === "UNAUTHENTICATED") redirect("/sign-in");
      return (
        <main id="main-content" tabIndex={-1} className="setup access-state">
          <h1>Member fees unavailable</h1>
          <p>{error.message}</p>
          <Link href="/workspace">Return to workspace</Link>
        </main>
      );
    }
    throw error;
  }
  return <FeesScreen key={data.requestId} initial={data} />;
}
