import Hero from "@/sections/Hero";

const placeholders = [
  { id: "work", title: "Work" },
  { id: "about", title: "About" },
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <main>
      <Hero />
      {placeholders.map((s) => (
        <section key={s.id} id={s.id} className="min-h-screen px-5 py-28 md:px-10">
          <h2 className="font-display text-3xl font-bold">{s.title}</h2>
          <p className="mt-2 text-muted">Coming in a later phase.</p>
        </section>
      ))}
    </main>
  );
}