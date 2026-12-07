import { projects } from "@/data/projects";

export default function StaticGallery() {
  return (
    <ul className="grid h-full grid-cols-2 gap-3 overflow-hidden p-6 pt-24 opacity-60 md:grid-cols-3">
      {projects.map((p) => (
        <li key={p.slug} className="rounded-md border border-line bg-gradient-to-br from-white/10 to-transparent p-4">
          <p className="font-display text-lg">{p.title}</p>
          <p className="mt-1 text-xs text-muted">{p.highlights.join(" · ")}</p>
        </li>
      ))}
    </ul>
  );
}