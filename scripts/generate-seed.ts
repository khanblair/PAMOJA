import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createSeed } from "../src/data/seed";
import { appDataSchema } from "../src/types";

const seed = appDataSchema.parse(createSeed());
writeFileSync(resolve(process.cwd(), "src/data/seed.json"), `${JSON.stringify(seed, null, 2)}\n`);
process.stdout.write(
  `Wrote ${seed.registrations.length} sample registrations to src/data/seed.json\n`,
);
