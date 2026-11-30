import AddOutlined from "@mui/icons-material/AddOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { formatRupiah } from "../../lib/format";
import { useDebounce } from "../../lib/useDebounce";
import { getProducts, updateProduct } from "./api";
import ProductFormDialog from "./ProductFormDialog";
import type { Product, ProductStatus } from "./types";

type Notice = { message: string; severity: "success" | "error" };

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductStatus>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState<Product | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { search: debouncedSearch, status }],
    queryFn: () =>
      getProducts({ search: debouncedSearch || undefined, status }),
    placeholderData: keepPreviousData,
  });

  const toggleMutation = useMutation({
    mutationFn: (product: Product) =>
      updateProduct(product.id, { isActive: !product.isActive }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setConfirmOpen(false);
      setNotice({
        message: saved.isActive
          ? `Produk ${saved.name} diaktifkan`
          : `Produk ${saved.name} dinonaktifkan`,
        severity: "success",
      });
    },
    onError: () => {
      setConfirmOpen(false);
      setNotice({ message: "Gagal mengubah status produk", severity: "error" });
    },
  });

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setFormOpen(true);
  }

  function openToggle(product: Product) {
    setToggling(product);
    setConfirmOpen(true);
  }

  const willDeactivate = toggling?.isActive ?? false;

  let content;

  if (isLoading) {
    content = <Typography>Memuat produk...</Typography>;
  } else if (isError) {
    content = <Typography>Gagal memuat produk</Typography>;
  } else if (!data || data.length === 0) {
    content = <Typography>Tidak ada produk</Typography>;
  } else {
    content = (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Nama</TableCell>
              <TableCell align="right">Harga</TableCell>
              <TableCell align="right">Stok</TableCell>
              <TableCell align="right">Min. Stok</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Aksi</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {data.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.sku}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell align="right">
                  {formatRupiah(product.defaultPrice)}
                </TableCell>
                <TableCell align="right">{product.stock}</TableCell>
                <TableCell align="right">{product.minStock}</TableCell>
                <TableCell>
                  <Chip
                    label={product.isActive ? "Aktif" : "Nonaktif"}
                    color={product.isActive ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => openEdit(product)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={product.isActive ? "Nonaktifkan" : "Aktifkan"}>
                    <IconButton
                      size="small"
                      onClick={() => openToggle(product)}
                    >
                      {product.isActive ? (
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
      </TableContainer>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4">Produk</Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
            Kelola daftar produk, harga, dan status.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={openCreate}
        >
          Tambah Produk
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 3, mb: 2 }}>
        <TextField
          size="small"
          placeholder="Cari nama atau SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <ToggleButtonGroup
          value={status}
          exclusive
          size="small"
          onChange={(_, value) => {
            if (value) setStatus(value);
          }}
        >
          <ToggleButton value="all">Semua</ToggleButton>
          <ToggleButton value="active">Aktif</ToggleButton>
          <ToggleButton value="inactive">Nonaktif</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {content}

      <ProductFormDialog
        key={editing?.id ?? "new"}
        open={formOpen}
        product={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          setNotice({
            message: editing
              ? `Produk ${saved.name} berhasil diperbarui`
              : `Produk ${saved.name} berhasil ditambahkan`,
            severity: "success",
          });
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={willDeactivate ? "Nonaktifkan produk?" : "Aktifkan produk?"}
        message={
          willDeactivate
            ? `${toggling?.name} tidak akan muncul di POS, tapi riwayatnya tetap aman.`
            : `${toggling?.name} akan bisa dijual lagi.`
        }
        confirmLabel={willDeactivate ? "Nonaktifkan" : "Aktifkan"}
        confirmColor={willDeactivate ? "error" : "primary"}
        loading={toggleMutation.isPending}
        onConfirm={() => {
          if (toggling) toggleMutation.mutate(toggling);
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={notice?.severity}
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}