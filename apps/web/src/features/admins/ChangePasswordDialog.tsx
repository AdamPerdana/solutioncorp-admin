import { Alert, Stack, TextField } from "@mui/material";
import { useState } from "react";
import FormDialog from "../../components/FormDialog";
import { getErrorMessage } from "../../lib/errors";
import { useChangeOwnPassword } from "./queries";

type Props = {
  onClose: () => void;
  onSaved: () => void;
};

export default function ChangePasswordDialog({ onClose, onSaved }: Props) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const mutation = useChangeOwnPassword();

  const mismatch = repeat !== "" && repeat !== next;
  const canSubmit = current !== "" && next.length >= 8 && repeat === next;

  return (
    <FormDialog
      open
      title="Ganti password"
      canSubmit={canSubmit}
      saving={mutation.isPending}
      onClose={onClose}
      onSubmit={() =>
        mutation.mutate(
          { currentPassword: current, newPassword: next },
          { onSuccess: onSaved },
        )
      }
    >
      <Stack spacing={2}>
        {mutation.isError && (
          <Alert severity="error">
            {getErrorMessage(mutation.error, "Gagal mengganti password.")}
          </Alert>
        )}
        <TextField
          label="Password lama"
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <TextField
          label="Password baru"
          type="password"
          autoComplete="new-password"
          required
          helperText="Minimal 8 karakter"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <TextField
          label="Ulangi password baru"
          type="password"
          autoComplete="new-password"
          required
          error={mismatch}
          helperText={mismatch ? "Belum sama dengan password baru" : " "}
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
        />
      </Stack>
    </FormDialog>
  );
}
