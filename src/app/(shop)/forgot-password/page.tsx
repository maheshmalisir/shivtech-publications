import type { Metadata } from "next";
import { forgotPassword } from "@/app/actions/account";
import { AuthShell } from "@/components/auth-shell";
import { ForgotFields } from "../login/fields";
export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };
export default function Forgot() { return <AuthShell title="Forgot your password?" pose="think" intro="Enter your email and we will send a link to choose a new one."><ForgotFields action={forgotPassword} /></AuthShell>; }
