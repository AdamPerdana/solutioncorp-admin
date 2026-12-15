import { Box, Paper, TablePagination, Typography } from "@mui/material";
import { formatDate, formatRupiah } from "../../lib/format";
import PurchaseOrderStatusChip from "./PurchaseOrderStatusChip";
import type { PurchaseOrder } from "./types";

// HP: nomor + status, supplier, tanggal + total (bertumpuk)
// laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "220px 120px minmax(0, 1fr) 150px 100px",
  },
  gridTemplateAreas: {
    xs: `"number status" "supplier supplier" "date total"`,
    md: `"number date supplier total status"`,
  },
};

type Props = {
  purchaseOrders: PurchaseOrder[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onOpen: (purchaseOrder: PurchaseOrder) => void;
};

export default function PurchaseOrdersList({
  purchaseOrders,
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
        <span>Supplier</span>
        <Box sx={{ textAlign: "right" }}>Total</Box>
        <span>Status</span>
      </Box>

      {purchaseOrders.map((purchaseOrder) => (
        <Box
          key={purchaseOrder.id}
          role="button"
          tabIndex={0}
          onClick={() => onOpen(purchaseOrder)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onOpen(purchaseOrder);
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
            {purchaseOrder.number}
          </Typography>
          <Typography
            sx={{ gridArea: "date" }}
            variant="body2"
            color="text.secondary"
          >
            {formatDate(purchaseOrder.date)}
          </Typography>
          <Typography sx={{ gridArea: "supplier" }} noWrap>
            {purchaseOrder.supplierName}
          </Typography>
          <Typography sx={{ gridArea: "total", textAlign: "right" }}>
            {formatRupiah(purchaseOrder.total)}
          </Typography>
          <Box
            sx={{
              gridArea: "status",
              justifySelf: { xs: "end", md: "start" },
            }}
          >
            <PurchaseOrderStatusChip purchaseOrder={purchaseOrder} />
          </Box>
        </Box>
      ))}

      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        rowsPerPage={limit}
        rowsPerPageOptions={[10, 20, 50]}
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        onRowsPerPageChange={(e) => onLimitChange(Number(e.target.value))}
        labelRowsPerPage="Baris"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} dari ${count}`
        }
      />
    </Paper>
  );
}
