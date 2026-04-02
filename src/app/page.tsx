import { list } from "@/lib/list";
import { countSafeReports } from "@/utils/adventHelpers";

//Get the values to render to the screen.
const { safe, safeDampened } = countSafeReports(list);

// Renders the two totals required by the challenge.
export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <span>How many are safe?</span> <span id="safe">{safe}</span>
      <span>How many are safe dampened?</span>
      <span id="safeDampened">{safeDampened}</span>
    </div>
  );
}
