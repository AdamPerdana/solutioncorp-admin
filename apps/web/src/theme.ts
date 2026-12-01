import { createTheme } from "@mui/material/styles";

const bodyFont = '"Inter", sans-serif';
const headingFont = '"Space Grotesk", sans-serif';

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#3E9DD9" },
    secondary: { main: "#7FD4E8" },
    background: {
      default: "#07090B",
      paper: "#0F1318",
    },
    text: {
      primary: "#F1F5F7",
      secondary: "#7C8790",
    },
  },
  typography: {
    fontFamily: bodyFont,
    fontSize: 13,
    h1: { fontFamily: headingFont, fontWeight: 600 },
    h2: { fontFamily: headingFont, fontWeight: 600 },
    h3: { fontFamily: headingFont, fontWeight: 600 },
    h4: { fontFamily: headingFont, fontWeight: 600, fontSize: "1.5rem" },
    h5: { fontFamily: headingFont, fontWeight: 600 },
    h6: { fontFamily: headingFont, fontWeight: 600 },
    button: { textTransform: "none" },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "*": {
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255,255,255,0.15) transparent",
        },
        body: {
          backgroundImage:
            "radial-gradient(ellipse 900px 500px at 50% -10%, rgba(62,157,217,0.14), transparent)",
          backgroundAttachment: "fixed",
        },
      },
    },
    MuiTable: {
      defaultProps: {
        size: "small",
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
      },
    },
  },
});

export default theme;
