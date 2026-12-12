import { GradesRoadmap } from "@/components/roadmap/GradesRoadmap";
import { RequireSignIn } from "@/components/RequireSignIn";

// (it. 662, Julian) the page after Sign in: choose a school, a grade, a topic — then the app opens on it
export default function RoadmapPage() {
  return (
    <RequireSignIn>
      <div className="explorer-in">
        <GradesRoadmap />
      </div>
    </RequireSignIn>
  );
}
