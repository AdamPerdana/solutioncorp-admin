import { Box, Link, Paper, TablePagination, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { purchaseOrderDetailPath } from "../../config/routes";
import { formatDateTime } from "../../lib/format";
import type { StockMovement, StockType } from "./types";

const typeLabels: Record<StockType, string> = {
  PURCHASE: "Pembelian",
  SALE: "Penjualan",
  ADJUSTMENT: "Penyesuaian",
  VOID: "Batal",
};

// HP: jenis + qty, tanggal + stok akhir, keterangan (bertumpuk)
// laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "170px 120px 80px 100px minmax(0, 1fr)",
  },
  gridTemplateAreas: {
    xs: `"type qty" "date after" "note note"`,
    md: `"date type qty after note"`,
  },
};

type Props = {
  movements: StockMovement[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export default function StockMovementsList({
  movements,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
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
        <span>Tanggal</span>
        <span>Jenis</span>
        <Box sx={{ textAlign: "right" }}>Qty</Box>
        <Box sx={{ textAlign: "right" }}>Stok akhir</Box>
        <span>Keterangan</span>
      </Box>

      {movements.map((movement) => (
        <Box
          key={movement.id}
          sx={{
            ...ROW_GRID,
            px: 2,
            py: 1.5,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Typography
            sx={{ gridArea: "date" }}
            variant="body2"
            color="text.secondary"
          >
            {formatDateTime(movement.createdAt)}
          </Typography>
          <Typography
            sx={{ gridArea: "type", fontWeight: { xs: 600, md: 400 } }}
          >
            {typeLabels[movement.type]}
          </Typography>
          <Typography
            sx={{ gridArea: "qty", textAlign: "right", fontWeight: 600 }}
            color={movement.qty > 0 ? "success.main" : "error.main"}
          >
            {movement.qty > 0 ? `+${movement.qty}` : movement.qty}
          </Typography>

          {/* HP: tulis "stok" biar jelas angka apa */}
          <Typography
            sx={{
              gridArea: "after",
              textAlign: "right",
              color: { xs: "text.secondary", md: "text.primary" },
            }}
            variant="body2"
          >
            <Box component="span" sx={{ display: { md: "none" } }}>
              stok{" "}
            </Box>
            {movement.stockAfter}
          </Typography>

          <Typography sx={{ gridArea: "note" }} variant="body2" noWrap>
            {movement.purchaseOrder ? (
              <Link
                component={RouterLink}
                to={purchaseOrderDetailPath(movement.purchaseOrder.id)}
              >
                {movement.purchaseOrder.number}
              </Link>
            ) : (
              (movement.note ?? "-")
            )}
          </Typography>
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
