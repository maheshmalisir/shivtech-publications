import type { Metadata } from "next";
import { resetPassword } from "@/app/actions/account";
import { AuthShell } from "@/components/auth-shell";
import { ResetFields } from "../login/fields";
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) { return <AuthShell title="Choose a new password" pose="secure"><ResetFields action={resetPassword} token={(await searchParams).token ?? ""} /></AuthShell>; }
