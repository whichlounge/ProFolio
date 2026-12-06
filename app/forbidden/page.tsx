import Link from "next/link";

export const metadata = { title: "403 - Forbidden" };

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-6xl font-extrabold text-[#6854d9]">403</p>
      <h1 className="mt-4 text-2xl font-bold text-[#171b2d]">Access denied</h1>
      <p className="mt-2 text-gray-500">You don&apos;t have permission to view this page.</p>
      <Link href="/dashboard" className="mt-6 inline-block rounded-xl bg-[#6854d9] px-6 py-3 font-semibold text-white">
        Back to dashboard
      </Link>
    </div>
  );
}
