import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { ROUTES } from "../../config/routes";
import { DEFAULT_APP_NAME } from "../../lib/companyProfile";
import { useDemoInfo } from "../../lib/demo";
import { useLogin, usePublicCompanyName } from "./queries";

// 429 = kebanyakan percobaan (rate limit), sisanya anggap salah password
function getLoginError(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 429) {
    return "Terlalu banyak percobaan login, coba beberapa saat lagi";
  }
  return "Username atau password salah";
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const companyName = usePublicCompanyName();
  const { data: demo } = useDemoInfo();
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
        <Typography variant="h5">
          {companyName.data || DEFAULT_APP_NAME}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
          Masuk ke dashboard admin
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {demo?.demo && (
              <Alert
                severity="info"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => {
                      setUsername(demo.username ?? "");
                      setPassword(demo.password ?? "");
                    }}
                  >
                    Isi
                  </Button>
                }
              >
                Mode Demo · {demo.username} / {demo.password}
              </Alert>
            )}

            {loginMutation.isError && (
              <Alert severity="error">
                {getLoginError(loginMutation.error)}
              </Alert>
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
