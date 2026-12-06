"use client";

// Friendly error UI: never shows the stack trace / error message to users
export default function ErrorView({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-5xl">⚠️</p>
      <h1 className="mt-4 text-2xl font-bold text-[#171b2d]">Something went wrong</h1>
      <p className="mt-2 text-gray-500">Please try again. If the problem continues, come back later.</p>
      <button onClick={reset} className="mt-6 rounded-xl bg-[#6854d9] px-6 py-3 font-semibold text-white">
        Try again
      </button>
    </div>
  );
}
