import Link from "next/link";

export default function PlaceNotFound() {
  return <main className="place-state"><h1>This name is not here.</h1><p>It may have moved beyond this local copy of the artwork.</p><Link href="/">Return to the map</Link></main>;
}
