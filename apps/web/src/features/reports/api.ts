import { api } from "../../lib/api";
import type {
  AgingReport,
  InventoryValue,
  Period,
  ProfitLoss,
  SalesGroup,
  SalesReport,
} from "./types";

export async function getProfitLoss(period: Period) {
  const response = await api.get<ProfitLoss>("/reports/profit-loss", {
    params: period,
  });
  return response.data;
}

export async function getSalesReport(period: Period, groupBy: SalesGroup) {
  const response = await api.get<SalesReport>("/reports/sales", {
    params: { ...period, groupBy },
  });
  return response.data;
}

export async function getAging() {
  const response = await api.get<AgingReport>("/reports/aging");
  return response.data;
}

export async function getInventoryValue() {
  const response = await api.get<InventoryValue>("/reports/inventory-value");
  return response.data;
}
