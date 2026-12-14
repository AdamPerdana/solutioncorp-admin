import { createTheme } from "@mui/material/styles";

const publicTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1565C0" },
    background: { default: "#F4F5F7", paper: "#FFFFFF" },
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    fontSize: 13,
    button: { textTransform: "none" },
  },
  shape: { borderRadius: 10 },
});

export default publicTheme;
