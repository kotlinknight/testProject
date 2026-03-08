import { WatchManagerView } from "../components/watch-manager-view";

export default function FavoritesPage() {
  return (
    <WatchManagerView
      title="Favorite Titles"
      description="A quick view of every movie and series you have marked as favorite."
      view="favorites"
    />
  );
}
