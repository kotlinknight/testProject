import { WatchManagerView } from "../components/watch-manager-view";

export default function InProgressPage() {
  return (
    <WatchManagerView
      title="Currently Watching"
      description="Focus only on titles in progress and keep completion moving."
      view="in-progress"
    />
  );
}
