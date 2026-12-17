import CloseOutlined from "@mui/icons-material/CloseOutlined";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  canSubmit: boolean;
  saving: boolean;
  onSubmit: () => void;
  onClose: () => void;
  // ganti tulisan Batal, misal jadi Selesai
  closeLabel?: string;
  children: ReactNode;
};

// laptop: dialog biasa (Batal · Simpan di bawah)
// HP: layar penuh, X + Simpan di atas biar ga ketutup keyboard
export default function FormDialog({
  open,
  title,
  canSubmit,
  saving,
  onSubmit,
  onClose,
  closeLabel,
  children,
}: Props) {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));

  const submitLabel = saving ? "Menyimpan..." : "Simpan";
  const submitDisabled = !canSubmit || saving;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={isPhone}
    >
      {isPhone ? (
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1,
            py: 1,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {closeLabel ? (
            <Button onClick={onClose} disabled={saving}>
              {closeLabel}
            </Button>
          ) : (
            <IconButton aria-label="Tutup" onClick={onClose} disabled={saving}>
              <CloseOutlined />
            </IconButton>
          )}
          <Box component="span" sx={{ flex: 1 }}>
            {title}
          </Box>
          <Button onClick={onSubmit} disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </DialogTitle>
      ) : (
        <DialogTitle>{title}</DialogTitle>
      )}

      <DialogContent>
        <Box sx={{ pt: isPhone ? 2 : 1 }}>{children}</Box>
      </DialogContent>

      {!isPhone && (
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            {closeLabel ?? "Batal"}
          </Button>
          <Button
            variant="contained"
            onClick={onSubmit}
            disabled={submitDisabled}
          >
            {submitLabel}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
