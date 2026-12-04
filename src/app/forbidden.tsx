import Link from "next/link";

// Rendered with status 403 when gate 2 refuses a page; it shows no report data.
export default function Forbidden() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">You don&apos;t have access to this page</h1>
      <Link href="/login" className="underline">
        Back to sign-in
      </Link>
    </main>
  );
}
