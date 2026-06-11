import { marketPuzzles } from "@/data/puzzles";
import { validateMarketPuzzles } from "@/lib/puzzleValidation";

const errors = validateMarketPuzzles(marketPuzzles);

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated ${marketPuzzles.length} market puzzles.`);
