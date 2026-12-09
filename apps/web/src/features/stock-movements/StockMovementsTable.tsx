import {
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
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

type Props = {
  movements: StockMovement[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export default function StockMovementsTable({
  movements,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: Props) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Tanggal</TableCell>
            <TableCell>Jenis</TableCell>
            <TableCell align="right">Qty</TableCell>
            <TableCell align="right">Stok akhir</TableCell>
            <TableCell>Keterangan</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {movements.map((movement) => (
            <TableRow key={movement.id}>
              <TableCell>{formatDateTime(movement.createdAt)}</TableCell>
              <TableCell>{typeLabels[movement.type]}</TableCell>
              <TableCell align="right">
                <Typography
                  component="span"
                  color={movement.qty > 0 ? "success.main" : "error.main"}
                >
                  {movement.qty > 0 ? `+${movement.qty}` : movement.qty}
                </Typography>
              </TableCell>
              <TableCell align="right">{movement.stockAfter}</TableCell>
              <TableCell>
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        rowsPerPage={limit}
        rowsPerPageOptions={[10, 20, 50]}
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        onRowsPerPageChange={(e) => onLimitChange(Number(e.target.value))}
        labelRowsPerPage="Baris per halaman"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} dari ${count}`
        }
      />
    </TableContainer>
  );
}
