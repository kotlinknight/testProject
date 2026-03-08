import { WatchManagerView } from "./components/watch-manager-view";

export default function Home() {
  return (
    <WatchManagerView
      title="Movies and Series Dashboard"
      description="Track your wishlist, current sessions, completed titles, and favorites in one place."
      view="dashboard"
    />
  );
}
