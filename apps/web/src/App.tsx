import { Box, Typography, Button, withTheme, colors} from "@mui/material";


export default function App() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4">Solution Corp Admin</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Tema sudah terpasang.
      </Typography>
      <Button variant="contained" size="medium" color="secondary"
        onClick={() => {
          alert("Tombol diklik!");
        }}
      >
        Klik Saya
      </Button>
    </Box>
  );
}