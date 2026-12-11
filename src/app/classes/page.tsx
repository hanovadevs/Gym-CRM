import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getClasses } from "@/modules/classes";
import { ClassesScreen } from "@/modules/classes/classes-screen";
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
    data = await getClasses().get(await headers(), await searchParams);
  } catch (error) {
    if (error instanceof AccessError || error instanceof BusinessError) {
      if (error.code === "UNAUTHENTICATED") redirect("/sign-in");
      return (
        <main id="main-content" tabIndex={-1} className="setup access-state">
          <h1>Classes unavailable</h1>
          <p>{error.message}</p>
          <Link href="/workspace">Return to workspace</Link>
        </main>
      );
    }
    throw error;
  }
  return <ClassesScreen key={data.requestId} initial={data} />;
}
