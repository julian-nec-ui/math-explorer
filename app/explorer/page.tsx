import MathExplorer from "@/components/MathExplorer";

// (it. 522) the app — it fades in (from Sign in: after the start page has faded out)
export default function ExplorerPage() {
  return (
    <div className="explorer-in">
      <MathExplorer />
    </div>
  );
}
