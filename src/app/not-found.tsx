import { StatusPage } from "@/components/status-page";

export default function NotFound() {
  return (
    <StatusPage
      title="Page not found"
      message="It may have been deleted, or you may not have access."
    />
  );
}
