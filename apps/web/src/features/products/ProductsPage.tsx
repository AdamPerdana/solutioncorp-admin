import AddOutlined from "@mui/icons-material/AddOutlined";
import {
  Alert,
  Box,
  Button,
  Snackbar,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useDebounce } from "../../lib/useDebounce";
import ProductFormDialog from "./ProductFormDialog";
import ProductsList from "./ProductsList";
import { useProducts, useToggleProductActive } from "./queries";
import type { Product, ProductStatus } from "./types";

type Notice = { message: string; severity: "success" | "error" };

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductStatus>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState<Product | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useProducts({
    search: debouncedSearch || undefined,
    status,
  });
  const toggleMutation = useToggleProductActive();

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

  function confirmToggle() {
    if (!toggling) return;

    toggleMutation.mutate(toggling, {
      onSuccess: (saved) => {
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
        setNotice({
          message: "Gagal mengubah status produk",
          severity: "error",
        });
      },
    });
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
      <ProductsList products={data} onEdit={openEdit} onToggle={openToggle} />
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h4">Produk</Typography>

        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={openCreate}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Tambah Produk
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 3, mb: 2 }}>
        <TextField
          placeholder="Cari nama atau SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: { xs: "100%", sm: 280 } }}
        />

        {/* HP: 3 tombol dibagi rata selebar layar */}
        <ToggleButtonGroup
          value={status}
          exclusive
          size="small"
          sx={{
            width: { xs: "100%", sm: "auto" },
            "& .MuiToggleButton-root": { flex: { xs: 1, sm: "none" } },
          }}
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
        onConfirm={confirmToggle}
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
