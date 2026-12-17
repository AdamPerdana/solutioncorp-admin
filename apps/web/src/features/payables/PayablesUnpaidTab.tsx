import { Box, Checkbox, Chip, Link, Paper, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { purchaseOrderDetailPath, ROUTES } from "../../config/routes";
import { formatRupiah } from "../../lib/format";
import { OLD_PAYABLE_DAYS } from "./payableHelpers";
import type { PayableSupplier } from "./types";

type Props = {
  suppliers: PayableSupplier[];
  selected: Set<number>;
  onToggle: (ids: number[], checked: boolean) => void;
};

// dari detail PO, tombol kembali → Hutang
const BACK_TO_PAYABLES = {
  backTo: { path: ROUTES.payables, label: "Hutang" },
};

// HP: centang + nomor + total, umur di bawah; laptop: sebaris
const ROW_GRID = {
  display: "grid",
  columnGap: 1,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "auto minmax(0, 1fr) auto",
    md: "auto 200px minmax(0, 1fr) 130px",
  },
  gridTemplateAreas: {
    xs: `"check number total" ". age age"`,
    md: `"check number age total"`,
  },
};

export default function PayablesUnpaidTab({
  suppliers,
  selected,
  onToggle,
}: Props) {
  if (suppliers.length === 0) {
    return (
      <Typography color="text.secondary">
        Tidak ada hutang yang belum diproses
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {suppliers.map((supplier) => {
        const ids = supplier.orders.map((order) => order.id);
        const checkedCount = ids.filter((id) => selected.has(id)).length;

        return (
          <Paper key={supplier.supplierId} sx={{ p: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
                {/* centang semua PO supplier ini */}
                <Checkbox
                  size="small"
                  checked={checkedCount === ids.length}
                  indeterminate={checkedCount > 0 && checkedCount < ids.length}
                  onChange={(e) => onToggle(ids, e.target.checked)}
                  slotProps={{
                    input: {
                      "aria-label": `Pilih semua PO ${supplier.supplierName}`,
                    },
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }} noWrap>
                    {supplier.supplierName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {supplier.orders.length} PO · {supplier.bankAccount}
                  </Typography>
                </Box>
              </Box>
              <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                {formatRupiah(supplier.total)}
              </Typography>
            </Box>

            {supplier.orders.map((order) => {
              const isOld = order.ageDays > OLD_PAYABLE_DAYS;

              return (
                <Box
                  key={order.id}
                  sx={{
                    ...ROW_GRID,
                    py: 0.5,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                >
                  <Checkbox
                    size="small"
                    sx={{ gridArea: "check" }}
                    checked={selected.has(order.id)}
                    onChange={(e) => onToggle([order.id], e.target.checked)}
                    slotProps={{
                      input: { "aria-label": `Pilih ${order.number}` },
                    }}
                  />
                  <Link
                    component={RouterLink}
                    to={purchaseOrderDetailPath(order.id)}
                    state={BACK_TO_PAYABLES}
                    sx={{ gridArea: "number", wordBreak: "break-all" }}
                  >
                    {order.number}
                  </Link>
                  <Box
                    sx={{
                      gridArea: "age",
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: isOld ? "warning.main" : "text.secondary",
                        fontWeight: isOld ? 600 : undefined,
                      }}
                    >
                      {order.ageDays} hari
                    </Typography>
                    {order.isDropship && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`Dropship → ${order.dropshipCustomerName ?? "-"}`}
                      />
                    )}
                  </Box>
                  <Typography
                    sx={{
                      gridArea: "total",
                      textAlign: "right",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatRupiah(order.total)}
                  </Typography>
                </Box>
              );
            })}
          </Paper>
        );
      })}
    </Box>
  );
}
