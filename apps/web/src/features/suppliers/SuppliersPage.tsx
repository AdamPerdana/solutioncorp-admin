import AddOutlined from "@mui/icons-material/AddOutlined";
import {
  Alert,
  Box,
  Button,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import FilterSelect from "../../components/FilterSelect";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useDebounce } from "../../lib/useDebounce";
import SupplierFormDialog from "./SupplierFormDialog";
import SuppliersList from "./SuppliersList";
import { useSuppliers, useToggleSupplierActive } from "./queries";
import type { Supplier, SupplierStatus } from "./types";

type Notice = { message: string; severity: "success" | "error" };

export default function SuppliersPage() {
  // filter & pagination
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SupplierStatus>("active");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // popup form, konfirmasi, notifikasi
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState<Supplier | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useSuppliers({
    search: debouncedSearch || undefined,
    status,
    page,
    limit,
  });
  const toggleMutation = useToggleSupplierActive();

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier);
    setFormOpen(true);
  }

  function openToggle(supplier: Supplier) {
    setToggling(supplier);
    setConfirmOpen(true);
  }

  function confirmToggle() {
    if (!toggling) return;

    toggleMutation.mutate(toggling, {
      onSuccess: (saved) => {
        setConfirmOpen(false);
        setNotice({
          message: saved.isActive
            ? `Supplier ${saved.name} diaktifkan`
            : `Supplier ${saved.name} dinonaktifkan`,
          severity: "success",
        });
      },
      onError: () => {
        setConfirmOpen(false);
        setNotice({
          message: "Gagal mengubah status supplier",
          severity: "error",
        });
      },
    });
  }

  const willDeactivate = toggling?.isActive ?? false;

  let content;

  if (isLoading) {
    content = <Typography>Memuat supplier...</Typography>;
  } else if (isError) {
    content = <Typography>Gagal memuat supplier</Typography>;
  } else if (!data || data.data.length === 0) {
    content = <Typography>Tidak ada supplier</Typography>;
  } else {
    content = (
      <SuppliersList
        suppliers={data.data}
        total={data.total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onEdit={openEdit}
        onToggle={openToggle}
      />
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
        <Typography variant="h4">Supplier</Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={openCreate}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Tambah Supplier
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 3, mb: 2 }}>
        <TextField
          placeholder="Cari nama, telepon, atau alamat"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: { xs: "100%", sm: 280 } }}
        />

        <FilterSelect<SupplierStatus>
          label="Status"
          value={status}
          options={[
            { value: "active", label: "Aktif" },
            { value: "inactive", label: "Nonaktif" },
            { value: "all", label: "Semua" },
          ]}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        />
      </Box>

      {content}

      <SupplierFormDialog
        key={editing?.id ?? "new"}
        open={formOpen}
        supplier={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          setNotice({
            message: editing
              ? `Supplier ${saved.name} berhasil diperbarui`
              : `Supplier ${saved.name} berhasil ditambahkan`,
            severity: "success",
          });
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={willDeactivate ? "Nonaktifkan supplier?" : "Aktifkan supplier?"}
        message={
          willDeactivate
            ? `${toggling?.name} tidak bisa dipilih di PO, tapi riwayatnya tetap aman.`
            : `${toggling?.name} bisa dipilih lagi di PO.`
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
