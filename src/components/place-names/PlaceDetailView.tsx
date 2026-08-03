import Link from "next/link";

import type { PublicNearbyPlaceName, PublicPlaceNameDetail } from "@/application/place-names/public-contracts";
import { PlaceContextMap } from "@/components/map/PlaceContextMap";
import { SharePlaceButton } from "@/components/place-names/SharePlaceButton";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));

export function PlaceDetailView({ item, nearby }: { item: PublicPlaceNameDetail; nearby: PublicNearbyPlaceName[] }) {
  return (
    <main className="place-detail">
      <nav className="place-detail-nav"><Link href="/">← Return to the map</Link></nav>
      <article>
        <header className="place-name-reading">
          <p className="place-detail-kicker">A name held here</p>
          <h1>{item.name}</h1>
          {item.story && <p className="place-story">{item.story}</p>}
        </header>
        <dl className="place-metadata">
          {item.memoryDate && <><dt>Memory date</dt><dd>{formatDate(`${item.memoryDate}T00:00:00.000Z`)}</dd></>}
          <dt>Placed</dt><dd>{formatDate(item.createdAt)}</dd>
          <dt>Location</dt><dd>{item.locationPrecisionWording}</dd>
        </dl>
        <SharePlaceButton name={item.name} />
        <PlaceContextMap latitude={item.displayLatitude} longitude={item.displayLongitude} name={item.name} />
      </article>
      <section className="nearby-names" aria-labelledby="nearby-heading">
        <h2 id="nearby-heading">Other names around here</h2>
        {nearby.length ? <ul>{nearby.map((peer) => <li key={peer.id}><Link href={peer.detailUrl}>{peer.name}</Link></li>)}</ul> : <p>This area is quiet for now.</p>}
      </section>
    </main>
  );
}
