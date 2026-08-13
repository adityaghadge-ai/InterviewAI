import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#7C3AED" },
    background: { default: "#0B0B14", paper: "rgba(255,255,255,0.05)" },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
        },
      },
    },
  },
});