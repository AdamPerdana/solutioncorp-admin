import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
import { formatDate, formatRupiah } from "../../lib/format";
import PurchaseOrderStatusChip from "./PurchaseOrderStatusChip";
import type { PurchaseOrder } from "./types";

type Props = {
  purchaseOrders: PurchaseOrder[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onOpen: (purchaseOrder: PurchaseOrder) => void;
};

export default function PurchaseOrdersTable({
  purchaseOrders,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onOpen,
}: Props) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nomor</TableCell>
            <TableCell>Tanggal</TableCell>
            <TableCell>Supplier</TableCell>
            <TableCell align="right">Total</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {purchaseOrders.map((purchaseOrder) => (
            <TableRow
              key={purchaseOrder.id}
              hover
              onClick={() => onOpen(purchaseOrder)}
              sx={{ cursor: "pointer" }}
            >
              <TableCell>{purchaseOrder.number}</TableCell>
              <TableCell>{formatDate(purchaseOrder.date)}</TableCell>
              <TableCell>{purchaseOrder.supplierName}</TableCell>
              <TableCell align="right">
                {formatRupiah(purchaseOrder.total)}
              </TableCell>
              <TableCell>
                <PurchaseOrderStatusChip purchaseOrder={purchaseOrder} />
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
