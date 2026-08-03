import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="text-page-header"><Link href="/">Another Name</Link><nav><Link href="/explore">Explore</Link></nav></header>
      <article>
        <p className="place-detail-kicker">A public place-naming artwork</p>
        <h1>Official names tell one story. Personal names can tell another.</h1>
        <p>Another Name is a public artwork made from the names people hold for ordinary places: a bench, a path, a corner, a tree, or a square metre of ground.</p>
        <h2>Names coexist</h2>
        <p>An official name and a personal name do not compete. They can occupy the same place at once. Many personal names can also be held there, each with equal standing.</p>
        <h2>A name is already a complete act</h2>
        <p>It may be serious, absurd, remembered, invented, or unexplained. A short name needs no story to justify itself.</p>
        <p className="about-return"><Link href="/explore">Read the names</Link></p>
      </article>
    </main>
  );
}
