import MathExplorer from "@/components/MathExplorer";
import { RequireSignIn } from "@/components/RequireSignIn";

// (it. 522) the app — it fades in (from Sign in: after the start page has faded out)
export default function ExplorerPage() {
  return (
    // (it. 547) only signed in: otherwise to Sign in
    <RequireSignIn>
      <div className="explorer-in">
        <MathExplorer />
      </div>
    </RequireSignIn>
  );
}
