/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-xl font-bold mb-4">Something went wrong!</h2>
      <button onClick={() => reset()} className="px-4 py-2 bg-red-500 text-white rounded">
        Try again
      </button>
    </div>
  );
}