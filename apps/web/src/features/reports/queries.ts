import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAging,
  getInventoryValue,
  getProfitLoss,
  getSalesReport,
} from "./api";
import type { Period, SalesGroup } from "./types";

export function useProfitLoss(period: Period) {
  return useQuery({
    queryKey: ["reports", "profit-loss", period],
    queryFn: () => getProfitLoss(period),
    placeholderData: keepPreviousData,
  });
}

export function useSalesReport(period: Period, groupBy: SalesGroup) {
  return useQuery({
    queryKey: ["reports", "sales", period, groupBy],
    queryFn: () => getSalesReport(period, groupBy),
    placeholderData: keepPreviousData,
  });
}

export function useAging() {
  return useQuery({ queryKey: ["reports", "aging"], queryFn: getAging });
}

export function useInventoryValue() {
  return useQuery({
    queryKey: ["reports", "inventory-value"],
    queryFn: getInventoryValue,
  });
}
