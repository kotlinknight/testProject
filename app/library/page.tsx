import { WatchManagerView } from "../components/watch-manager-view";

export default function LibraryPage() {
  return (
    <WatchManagerView
      title="Full Library"
      description="Manage all movies and series in one board. Update status, favorites, and completion from here."
      view="library"
    />
  );
}
