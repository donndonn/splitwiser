"use client";

import { StatusPage } from "@/components/status-page";
import { Button } from "@/components/ui/button";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <StatusPage
      title="Something went wrong"
      message="Check your connection and try again."
    >
      <Button type="button" size="lg" onClick={() => retry()}>
        Try again
      </Button>
    </StatusPage>
  );
}
