import { site } from "@/data/site";

const placeholders = [
  { id: "work", title: "Work" },
  { id: "about", title: "About" },
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <main>
      <section
        id="home"
        className="flex min-h-screen flex-col items-center justify-center px-5 text-center"
      >
        <h1 className="font-display text-5xl font-bold leading-[1.05] md:text-7xl">
          {site.headline[0]}
          <br />
          {site.headline[1]}
        </h1>
        <p className="mt-6 max-w-xl text-muted">{site.description}</p>
      </section>

      {placeholders.map((s) => (
        <section key={s.id} id={s.id} className="min-h-screen px-5 py-28 md:px-10">
          <h2 className="font-display text-3xl font-bold">{s.title}</h2>
          <p className="mt-2 text-muted">Coming in a later phase.</p>
        </section>
      ))}
    </main>
  );
}