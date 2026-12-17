import { Box, Paper, TablePagination, Typography } from "@mui/material";
import InvoiceShareActions from "../../components/InvoiceShareActions";
import { formatDate, formatRupiah } from "../../lib/format";
import InvoicePrintActions from "./InvoicePrintActions";
import SalesInvoiceStatusChip from "./SalesInvoiceStatusChip";
import type { SalesInvoice } from "./types";

type Props = {
  invoices: SalesInvoice[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onOpen: (invoice: SalesInvoice) => void;
};

// HP: nomor + status di atas, customer + tanggal di tengah, total di bawah
// layar lebar: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.5,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto auto",
    md: "220px 120px minmax(0, 1fr) 150px 170px 104px",
  },
  gridTemplateAreas: {
    xs: `"number number status" "customer customer customer" "date total actions"`,
    md: `"number date customer total status actions"`,
  },
};

export default function SalesInvoicesList({
  invoices,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onOpen,
}: Props) {
  return (
    <Paper>
      <Box
        sx={{
          ...ROW_GRID,
          display: { xs: "none", md: "grid" },
          px: 2,
          py: 1.5,
          color: "text.secondary",
          typography: "body2",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <span>Nomor</span>
        <span>Tanggal</span>
        <span>Customer</span>
        <Box sx={{ textAlign: "right" }}>Total</Box>
        <span>Status</span>
        <span />
      </Box>

      {invoices.map((invoice) => (
        <Box
          key={invoice.id}
          role="button"
          tabIndex={0}
          onClick={() => onOpen(invoice)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onOpen(invoice);
          }}
          sx={{
            ...ROW_GRID,
            px: 2,
            py: 1.5,
            cursor: "pointer",
            borderBottom: 1,
            borderColor: "divider",
            "&:hover": { bgcolor: "action.hover" },
          }}
        >
          <Typography sx={{ gridArea: "number" }} noWrap>
            {invoice.number ?? "Pesanan kirim nanti"}
          </Typography>
          <Typography
            sx={{ gridArea: "date" }}
            variant="body2"
            color="text.secondary"
          >
            {formatDate(invoice.date)}
          </Typography>
          <Typography sx={{ gridArea: "customer" }} noWrap>
            {invoice.customerName}
            {invoice.isDropship && (
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
              >
                {" "}
                · dropship
              </Typography>
            )}
          </Typography>
          <Typography sx={{ gridArea: "total", textAlign: "right" }}>
            {formatRupiah(invoice.total)}
          </Typography>
          <Box
            sx={{ gridArea: "status", justifySelf: { xs: "end", md: "start" } }}
          >
            <SalesInvoiceStatusChip invoice={invoice} />
          </Box>
          <Box sx={{ gridArea: "actions", display: "flex" }}>
            <InvoiceShareActions
              invoice={invoice}
              phone={invoice.customer?.phone ?? invoice.customerPhone}
              variant="icon"
            />
            <InvoicePrintActions invoice={invoice} variant="icons" />
          </Box>
        </Box>
      ))}

      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        rowsPerPage={limit}
        rowsPerPageOptions={[20, 50, 100]}
        labelRowsPerPage="Baris"
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        onRowsPerPageChange={(e) => onLimitChange(Number(e.target.value))}
      />
    </Paper>
  );
}
