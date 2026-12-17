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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormDialog from "../../components/FormDialog";
import { getErrorMessage } from "../../lib/errors";
import { useExpenseCategories, useSaveExpenseCategory } from "./queries";
import type { ExpenseCategory } from "./types";

function CategoryFormDialog({
  category,
  onClose,
  onSaved,
}: {
  category: ExpenseCategory | null;
  onClose: () => void;
  onSaved: (name: string) => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const mutation = useSaveExpenseCategory();

  return (
    <FormDialog
      open
      title={category ? "Edit kategori" : "Tambah kategori"}
      canSubmit={name.trim() !== ""}
      saving={mutation.isPending}
      onClose={onClose}
      onSubmit={() =>
        mutation.mutate(
          { id: category?.id ?? null, input: { name: name.trim() } },
          { onSuccess: (saved) => onSaved(saved.name) },
        )
      }
    >
      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getErrorMessage(mutation.error, "Gagal menyimpan kategori.")}
        </Alert>
      )}
      <TextField
        label="Nama kategori"
        required
        fullWidth
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 50 } }}
      />
    </FormDialog>
  );
}

export default function ExpenseCategoriesPage() {
  // undefined = form tutup, null = tambah baru
  const [editing, setEditing] = useState<ExpenseCategory | null | undefined>();
  const [toggling, setToggling] = useState<ExpenseCategory | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isError } = useExpenseCategories("all");
  const toggleMutation = useSaveExpenseCategory();

  const willDeactivate = toggling?.isActive ?? false;

  return (
    <Box sx={{ maxWidth: 700 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="h4">Kategori Biaya</Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={() => setEditing(null)}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Tambah kategori
        </Button>
      </Box>

      {isLoading && <Typography>Memuat kategori...</Typography>}
      {(isError || (!isLoading && !data)) && (
        <Typography>Gagal memuat kategori</Typography>
      )}

      {data && (
        <Paper>
          {data.map((category) => (
            <Box
              key={category.id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1,
                borderBottom: 1,
                borderColor: "divider",
                "&:last-of-type": { borderBottom: 0 },
              }}
            >
              <Typography
                sx={{ flex: 1, minWidth: 0 }}
                color={category.isActive ? "text.primary" : "text.secondary"}
                noWrap
              >
                {category.name}
              </Typography>
              {!category.isActive && <Chip label="Nonaktif" size="small" />}
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => setEditing(category)}>
                  <EditOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={category.isActive ? "Nonaktifkan" : "Aktifkan"}>
                <IconButton size="small" onClick={() => setToggling(category)}>
                  {category.isActive ? (
                    <BlockOutlined fontSize="small" />
                  ) : (
                    <CheckCircleOutlined fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          ))}
        </Paper>
      )}

      {editing !== undefined && (
        <CategoryFormDialog
          key={editing?.id ?? "new"}
          category={editing}
          onClose={() => setEditing(undefined)}
          onSaved={(name) => {
            setEditing(undefined);
            setNotice(`Kategori ${name} tersimpan`);
          }}
        />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={willDeactivate ? "Nonaktifkan kategori?" : "Aktifkan kategori?"}
        message={
          willDeactivate
            ? `${toggling?.name} tidak bisa dipilih lagi saat catat biaya. Biaya lama tetap aman.`
            : `${toggling?.name} bisa dipilih lagi saat catat biaya.`
        }
        confirmLabel={willDeactivate ? "Nonaktifkan" : "Aktifkan"}
        confirmColor={willDeactivate ? "error" : "primary"}
        loading={toggleMutation.isPending}
        onCancel={() => setToggling(null)}
        onConfirm={() => {
          if (!toggling) return;
          toggleMutation.mutate(
            { id: toggling.id, input: { isActive: !toggling.isActive } },
            {
              onSuccess: () => {
                setNotice(
                  `${toggling.name} ${willDeactivate ? "dinonaktifkan" : "diaktifkan"}`,
                );
                setToggling(null);
              },
            },
          );
        }}
      />

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  );
}
