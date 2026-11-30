import { Box, Typography } from "@mui/material";

export default function ProductPage() {
  return (
    <Box>
      <Typography variant="h4">Product</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Informasi produk akan tampil di sini.
      </Typography>
    </Box>
  );
}