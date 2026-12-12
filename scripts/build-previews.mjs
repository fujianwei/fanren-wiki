// Run from the project root after replacing any of the source scenes.
// Ship small static previews so the game server never has to resize a gallery on demand.
import { mkdir, readdir, stat } from "node:fs/promises";
import sharp from "sharp";

for (const group of ["focus", "fate"]) {
  const source = "public/game/scenes/" + group;
  const target = "public/game/previews/" + group;
  await mkdir(target, { recursive: true });
  const files = (await readdir(source)).filter(name => name.endsWith(group === "focus" ? ".webp" : "-1.webp"));
  let before = 0, after = 0;
  for (const name of files) {
    const file = source + "/" + name;
    before += (await stat(file)).size;
    const result = await sharp(file).resize({ width: 360, withoutEnlargement: true })
      .webp({ quality: 69, effort: 5 }).toFile(target + "/" + name);
    after += result.size;
  }
  console.log(group, files.length, before, "->", after, "bytes");
}
