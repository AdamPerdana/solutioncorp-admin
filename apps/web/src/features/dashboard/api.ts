import { api } from "../../lib/api";
import type { Period } from "../../lib/periods";
import type { Dashboard, DashboardTasks } from "./types";

export async function getDashboard(period: Period) {
  const response = await api.get<Dashboard>("/dashboard", { params: period });
  return response.data;
}

export async function getDashboardTasks() {
  const response = await api.get<DashboardTasks>("/dashboard/tasks");
  return response.data;
}
