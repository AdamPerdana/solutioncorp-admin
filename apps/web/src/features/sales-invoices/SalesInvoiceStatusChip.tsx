import { Chip } from "@mui/material";
import { getInvoiceStatus } from "./invoiceStatus";
import type { SalesInvoice } from "./types";

type Props = {
  invoice: SalesInvoice;
};

export default function SalesInvoiceStatusChip({ invoice }: Props) {
  const { label, color } = getInvoiceStatus(invoice);
  return <Chip label={label} color={color} size="small" />;
}
