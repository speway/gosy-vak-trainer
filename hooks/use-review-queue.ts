import { useEffect, useState } from "react";
import type { ProgressState } from "@/lib/trainer-types";

export function useReviewQueue(progress: ProgressState) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  return (id: string) => {
    const rating = progress.ratings[id];
    return (rating === 1 || rating === 2) && (progress.reviewAt?.[id] ?? 0) <= now;
  };
}
