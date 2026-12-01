import { Box, Typography } from "@mui/material";

export default function DashboardPage() {
  return (
    <Box>
      <Typography variant="h4">Dashboard</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Ringkasan dan tugas hari ini akan tampil di sini.
      </Typography>
    </Box>
  );
}
