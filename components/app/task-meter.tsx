/** One small bar per task, green when it passed. Decoration: say the numbers in text next to it. */
export function TaskMeter({ tasks }: { tasks: boolean[] }) {
  return (
    <span aria-hidden className="flex flex-wrap gap-[3px]">
      {tasks.map((passed, i) => (
        <span key={i} className={`h-1.5 w-4 rounded-xs ${passed ? "bg-app-green" : "bg-app-line-strong"}`} />
      ))}
    </span>
  );
}

export const scoreBars = ({ passed, total }: { passed: number; total: number }) => Array.from({ length: total }, (_, i) => i < passed);
