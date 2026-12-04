import { redirect } from "next/navigation";

// The app has no public start page: everyone begins at sign-in.
export default function StartPage() {
  redirect("/login");
}
