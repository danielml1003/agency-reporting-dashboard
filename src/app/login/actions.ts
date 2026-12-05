"use server";

import { redirect } from "next/navigation";
import { endSession, startSession } from "@/server/auth/session";
import { SIGN_IN_FAILED_MESSAGE, signIn } from "@/server/auth/sign-in";

// The account name comes back on failure because React resets the form after
// the action; the form shows it again so only the password needs retyping.
export type SignInState = { error: string | null; accountName: string };

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const accountName = formData.get("accountName");
  const password = formData.get("password");
  if (typeof accountName !== "string" || typeof password !== "string") {
    return { error: SIGN_IN_FAILED_MESSAGE, accountName: "" };
  }
  const signedIn = await signIn({ accountName: accountName.trim(), password });
  if (!signedIn) {
    return { error: SIGN_IN_FAILED_MESSAGE, accountName };
  }
  await startSession(signedIn.session);
  redirect(signedIn.landingPath);
}

export async function signOutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}
