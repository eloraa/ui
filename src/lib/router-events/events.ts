import { useNavigationStore } from "@/store/navigation";

export function onStart() {
  useNavigationStore.setState({ state: "navigating" });
}

export function onComplete() {
  useNavigationStore.setState({ state: "idle" });
}
