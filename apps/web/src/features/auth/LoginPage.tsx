import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { ROUTES } from "../../config/routes";
import { useLogin } from "./queries";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // halaman yang tadinya mau dibuka sebelum dilempar ke login
  const from = (location.state as { from?: string } | null)?.from;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    loginMutation.mutate(
      { username: username.trim(), password },
      {
        onSuccess: () => navigate(from ?? ROUTES.dashboard, { replace: true }),
      },
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper sx={{ width: "100%", maxWidth: 380, p: 4 }}>
        <Typography variant="h5">Solution Corp</Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
          Masuk ke dashboard admin
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {loginMutation.isError && (
              <Alert severity="error">Username atau password salah</Alert>
            )}

            <TextField
              label="Username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={
                !username.trim() || !password || loginMutation.isPending
              }
            >
              {loginMutation.isPending ? "Memproses..." : "Masuk"}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
