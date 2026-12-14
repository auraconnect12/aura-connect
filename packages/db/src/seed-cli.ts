import { seedAllContent } from "./seed";

async function main() {
  const overwrite = process.argv.includes("--overwrite");
  const result = await seedAllContent({ overwrite });
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.seeded ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
