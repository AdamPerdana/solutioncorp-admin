import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Box,
  Chip,
  IconButton,
  Paper,
  TablePagination,
  Tooltip,
  Typography,
} from "@mui/material";
import type { Customer } from "./types";

// HP: nama + status, telepon · kota, tempo + aksi (bertumpuk)
// laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "minmax(0, 1.3fr) 140px minmax(0, 1fr) 90px 90px 72px",
  },
  gridTemplateAreas: {
    xs: `"name status" "contact contact" "term actions"`,
    md: `"name phone address term status actions"`,
  },
};

const ONLY_PHONE = { display: { xs: "block", md: "none" } };
const ONLY_LAPTOP = { display: { xs: "none", md: "block" } };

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

export default function CustomersList({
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
        <span>Nama</span>
        <span>Telepon</span>
        <span>Alamat</span>
        <Box sx={{ textAlign: "right" }}>Tempo</Box>
        <span>Status</span>
        <span />
      </Box>

      {customers.map((customer) => {
        const isCash = customer.defaultTermDays === 0;

        return (
          <Box
            key={customer.id}
            sx={{
              ...ROW_GRID,
              px: 2,
              py: 1.5,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Typography sx={{ gridArea: "name" }} noWrap>
              {customer.name}
            </Typography>

            {/* HP: telepon & kota digabung 1 baris */}
            <Typography
              sx={{ gridArea: "contact", ...ONLY_PHONE }}
              variant="body2"
              color="text.secondary"
              noWrap
            >
              {customer.phone} · {customer.address}
            </Typography>

            <Typography sx={{ gridArea: "phone", ...ONLY_LAPTOP }} noWrap>
              {customer.phone}
            </Typography>
            <Typography sx={{ gridArea: "address", ...ONLY_LAPTOP }} noWrap>
              {customer.address}
            </Typography>

            <Typography sx={{ gridArea: "term", textAlign: { md: "right" } }}>
              {!isCash && (
                <Box component="span" sx={{ display: { md: "none" } }}>
                  Tempo{" "}
                </Box>
              )}
              {isCash ? "Tunai" : `${customer.defaultTermDays} hari`}
            </Typography>

            <Box
              sx={{
                gridArea: "status",
                justifySelf: { xs: "end", md: "start" },
              }}
            >
              <Chip
                label={customer.isActive ? "Aktif" : "Nonaktif"}
                color={customer.isActive ? "success" : "default"}
                size="small"
              />
            </Box>

            <Box
              sx={{ gridArea: "actions", display: "flex", justifySelf: "end" }}
            >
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
            </Box>
          </Box>
        );
      })}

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
