import type { Metadata } from "next";
import { SignUp } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Create your account", robots: { index: false } };

export default function SignUpPage() {
  return <SignUp />;
}
