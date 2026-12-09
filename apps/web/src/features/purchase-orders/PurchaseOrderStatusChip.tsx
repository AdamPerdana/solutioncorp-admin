import { Chip } from "@mui/material";
import type { PurchaseOrder } from "./types";

function daysSince(date: string) {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  const diff = new Date(today).getTime() - new Date(date).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

type Props = {
  purchaseOrder: PurchaseOrder;
};

export default function PurchaseOrderStatusChip({ purchaseOrder }: Props) {
  if (purchaseOrder.voidedAt) {
    return <Chip label="Batal" size="small" />;
  }

  if (purchaseOrder.paidAt) {
    return <Chip label="Lunas" color="success" size="small" />;
  }

  const days = daysSince(purchaseOrder.date);
  return <Chip label={`Hutang · ${days} hari`} color="warning" size="small" />;
}
