import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import type { Customer } from "./types";

function formatTerm(days: number) {
  return days === 0 ? "Tunai" : `${days} hari`;
}

type Props = {
  customers: Customer[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onEdit: (customer: Customer) => void;
  onToggle: (customer: Customer) => void;
};

export default function CustomersTable({
  customers,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onEdit,
  onToggle,
}: Props) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nama</TableCell>
            <TableCell>Telepon</TableCell>
            <TableCell>Alamat</TableCell>
            <TableCell align="right">Tempo</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Aksi</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>{customer.name}</TableCell>
              <TableCell>{customer.phone}</TableCell>
              <TableCell>{customer.address}</TableCell>
              <TableCell align="right">
                {formatTerm(customer.defaultTermDays)}
              </TableCell>
              <TableCell>
                <Chip
                  label={customer.isActive ? "Aktif" : "Nonaktif"}
                  color={customer.isActive ? "success" : "default"}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Edit">
                  <IconButton size="small" onClick={() => onEdit(customer)}>
                    <EditOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={customer.isActive ? "Nonaktifkan" : "Aktifkan"}>
                  <IconButton size="small" onClick={() => onToggle(customer)}>
                    {customer.isActive ? (
                      <BlockOutlined fontSize="small" />
                    ) : (
                      <CheckCircleOutlined fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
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
