import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Period } from "../../lib/periods";
import { getDashboard, getDashboardTasks } from "./api";

export function useDashboard(period: Period) {
  return useQuery({
    queryKey: ["dashboard", period],
    queryFn: () => getDashboard(period),
    placeholderData: keepPreviousData,
  });
}

export function useDashboardTasks() {
  return useQuery({
    queryKey: ["dashboard", "tasks"],
    queryFn: getDashboardTasks,
    refetchInterval: 60_000,
  });
}
