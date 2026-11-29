import { Box, Typography } from "@mui/material";

export default function ComingSoon() {
  return (
    <Box>
      <Typography variant="h4">Coming Soon</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Fitur ini akan hadir segera.
      </Typography>
    </Box>
  );
}
