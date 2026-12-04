"use server";

import { redirect } from "next/navigation";
import { endSession, startSession } from "@/server/auth/session";
import { SIGN_IN_FAILED_MESSAGE, signIn } from "@/server/auth/sign-in";

export type SignInState = { error: string | null };

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const accountName = formData.get("accountName");
  const password = formData.get("password");
  if (typeof accountName !== "string" || typeof password !== "string") {
    return { error: SIGN_IN_FAILED_MESSAGE };
  }
  const signedIn = await signIn({ accountName: accountName.trim(), password });
  if (!signedIn) {
    return { error: SIGN_IN_FAILED_MESSAGE };
  }
  await startSession(signedIn.session);
  redirect(signedIn.landingPath);
}

export async function signOutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}
