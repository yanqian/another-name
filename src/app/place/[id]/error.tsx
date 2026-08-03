"use client";

export default function PlaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="place-state"><h1>This name could not be reached.</h1><p>The rest of the map is still here.</p><button type="button" onClick={reset}>Try again</button></main>;
}
