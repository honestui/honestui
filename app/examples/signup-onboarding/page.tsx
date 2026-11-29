import type { Metadata } from "next";

import { SignupOnboarding } from "@/components/examples/signup-onboarding";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Signup and Onboarding",
  description: "Sign up, answer four questions, and watch a booking page build itself, made with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/signup-onboarding"),
  },
};

export default function SignupOnboardingPage() {
  return <SignupOnboarding />;
}
