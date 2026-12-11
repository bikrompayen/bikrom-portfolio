import * as THREE from "three";
import { projects } from "@/data/projects";

export const ATLAS_COLS = 4;
const TILE_W = 512;
const TILE_H = 320;

const techs = ["React", "Next.js", "Python", "TensorFlow", "PyTorch", "OpenCV", "PostgreSQL"];

const tiles = [
  ...projects.map((p) => ({
    title: p.title,
    sub: p.highlights.slice(0, 2).join(" · "),
    tag: p.status.toUpperCase(),
  })),
  ...techs.map((t) => ({ title: t, sub: "Technology", tag: "TECH" })),
];

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createAtlas() {
  const rows = Math.ceil(tiles.length / ATLAS_COLS);
  const canvas = document.createElement("canvas");
  canvas.width = TILE_W * ATLAS_COLS;
  canvas.height = TILE_H * rows;
  const ctx = canvas.getContext("2d")!;

  tiles.forEach((t, i) => {
    const x = (i % ATLAS_COLS) * TILE_W;
    const y = Math.floor(i / ATLAS_COLS) * TILE_H;
    const hue = (i * 47 + 210) % 360;

    // page background
    ctx.fillStyle = `hsl(${hue} 22% ${i % 2 ? 93 : 89}%)`;
    ctx.fillRect(x, y, TILE_W, TILE_H);

    // mini nav bar
    ctx.fillStyle = "#222";
    ctx.font = "600 14px Georgia, serif";
    ctx.fillText("Bikrom Payen", x + 24, y + 30);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let n = 0; n < 3; n++) ctx.fillRect(x + TILE_W - 150 + n * 44, y + 23, 30, 3);

    // image block (placeholder for a real screenshot)
    const bx = x + TILE_W * 0.58;
    const by = y + 56;
    const bw = TILE_W * 0.36;
    const bh = TILE_H - 56 - 28;
    const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    g.addColorStop(0, `hsl(${hue} 38% 62%)`);
    g.addColorStop(1, `hsl(${(hue + 35) % 360} 42% 24%)`);
    ctx.fillStyle = g;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.arc(bx + bw * 0.62, by + bh * 0.38, bh * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // tag
    ctx.fillStyle = `hsl(${hue} 45% 32%)`;
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText(t.tag, x + 32, y + 84);

    // title
    ctx.fillStyle = "#161616";
    ctx.font = "600 34px Georgia, 'Times New Roman', serif";
    wrap(ctx, t.title, 250)
      .slice(0, 4)
      .forEach((line, n) => ctx.fillText(line, x + 32, y + 126 + n * 38));

    // sub text
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.font = "400 17px system-ui, sans-serif";
    wrap(ctx, t.sub, 250)
      .slice(0, 2)
      .forEach((line, n) => ctx.fillText(line, x + 32, y + TILE_H - 44 + n * 22));
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return { texture, tileCount: tiles.length, rows };
}

export type Atlas = ReturnType<typeof createAtlas>;
