import AddOutlined from "@mui/icons-material/AddOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import KeyOutlined from "@mui/icons-material/KeyOutlined";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormDialog from "../../components/FormDialog";
import { getErrorMessage } from "../../lib/errors";
import { useMe } from "../auth/queries";
import {
  useAdmins,
  useCreateAdmin,
  useResetPassword,
  useUpdateAdmin,
} from "./queries";
import type { AdminAccount } from "./types";

function NewAdminDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const mutation = useCreateAdmin();

  const usernameOk = /^[a-z0-9._]{3,50}$/.test(username);

  return (
    <FormDialog
      open
      title="Tambah admin"
      canSubmit={name.trim() !== "" && usernameOk && password.length >= 8}
      saving={mutation.isPending}
      onClose={onClose}
      onSubmit={() =>
        mutation.mutate(
          { name: name.trim(), username, password },
          { onSuccess: (saved) => onSaved(saved.name) },
        )
      }
    >
      <Stack spacing={2}>
        {mutation.isError && (
          <Alert severity="error">
            {getErrorMessage(mutation.error, "Gagal menambah admin.")}
          </Alert>
        )}
        <TextField
          label="Nama"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Username"
          required
          autoComplete="off"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          error={username !== "" && !usernameOk}
          helperText="Untuk login. Huruf kecil, angka, titik, garis bawah"
        />
        <TextField
          label="Password"
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText="Minimal 8 karakter"
        />
      </Stack>
    </FormDialog>
  );
}

function ResetPasswordDialog({
  admin,
  onClose,
  onSaved,
}: {
  admin: AdminAccount;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [password, setPassword] = useState("");
  const mutation = useResetPassword();

  return (
    <FormDialog
      open
      title={`Reset password ${admin.name}`}
      canSubmit={password.length >= 8}
      saving={mutation.isPending}
      onClose={onClose}
      onSubmit={() =>
        mutation.mutate({ id: admin.id, password }, { onSuccess: onSaved })
      }
    >
      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getErrorMessage(mutation.error, "Gagal reset password.")}
        </Alert>
      )}
      <TextField
        label="Password baru"
        type="password"
        required
        fullWidth
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        helperText="Minimal 8 karakter. Kasih tahu ke orangnya langsung."
      />
    </FormDialog>
  );
}

export default function AdminsPage() {
  const { data: me } = useMe();
  const { data, isLoading, isError } = useAdmins();
  const toggleMutation = useUpdateAdmin();

  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState<AdminAccount | null>(null);
  const [toggling, setToggling] = useState<AdminAccount | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (me && !me.isMaster) {
    return <Typography>Menu ini khusus akun master.</Typography>;
  }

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
        <Typography variant="h4">Akun Admin</Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={() => setAdding(true)}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Tambah admin
        </Button>
      </Box>

      {isLoading && <Typography>Memuat admin...</Typography>}
      {isError && <Typography>Gagal memuat admin</Typography>}

      {data && (
        <Paper>
          {data.map((admin) => (
            <Box
              key={admin.id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1.25,
                borderBottom: 1,
                borderColor: "divider",
                "&:last-of-type": { borderBottom: 0 },
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  color={admin.isActive ? "text.primary" : "text.secondary"}
                  noWrap
                >
                  {admin.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  Login: {admin.username}
                </Typography>
              </Box>
              {admin.isMaster && (
                <Chip label="Master" size="small" color="primary" />
              )}
              {!admin.isActive && <Chip label="Nonaktif" size="small" />}
              {admin.id === me?.id && (
                <Chip label="Kamu" size="small" variant="outlined" />
              )}

              {!admin.isMaster && (
                <>
                  <Tooltip title="Reset password">
                    <IconButton
                      size="small"
                      onClick={() => setResetting(admin)}
                    >
                      <KeyOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={admin.isActive ? "Nonaktifkan" : "Aktifkan"}>
                    <IconButton size="small" onClick={() => setToggling(admin)}>
                      {admin.isActive ? (
                        <BlockOutlined fontSize="small" />
                      ) : (
                        <CheckCircleOutlined fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                </>
              )}
            </Box>
          ))}
        </Paper>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Admin baru bisa pakai semua menu kecuali Akun Admin. Ganti password
        sendiri lewat tombol di bawah menu samping.
      </Typography>

      {adding && (
        <NewAdminDialog
          onClose={() => setAdding(false)}
          onSaved={(name) => {
            setAdding(false);
            setNotice(`${name} ditambahkan`);
          }}
        />
      )}

      {resetting && (
        <ResetPasswordDialog
          admin={resetting}
          onClose={() => setResetting(null)}
          onSaved={() => {
            setNotice(`Password ${resetting.name} direset`);
            setResetting(null);
          }}
        />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={willDeactivate ? "Nonaktifkan admin?" : "Aktifkan admin?"}
        message={
          willDeactivate
            ? `${toggling?.name} tidak bisa login lagi. Riwayat transaksinya tetap aman.`
            : `${toggling?.name} bisa login lagi.`
        }
        confirmLabel={willDeactivate ? "Nonaktifkan" : "Aktifkan"}
        confirmColor={willDeactivate ? "error" : "primary"}
        loading={toggleMutation.isPending}
        onCancel={() => setToggling(null)}
        onConfirm={() => {
          if (!toggling) return;
          toggleMutation.mutate(
            { id: toggling.id, isActive: !toggling.isActive },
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
