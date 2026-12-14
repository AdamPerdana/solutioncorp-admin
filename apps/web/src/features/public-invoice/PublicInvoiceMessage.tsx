import { Box, Button, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  title: string;
  message: string;
  companyName?: string;
  action?: { label: string; href: string };
};

// halaman kosong: link ditutup / ga ketemu / gagal muat
export default function PublicInvoiceMessage({
  icon,
  title,
  message,
  companyName,
  action,
}: Props) {
  return (
    <Box sx={{ textAlign: "center", pt: 3 }}>
      {companyName && (
        <Typography sx={{ fontWeight: 600, fontSize: 16 }}>
          {companyName}
        </Typography>
      )}
      <Box sx={{ color: "text.secondary", fontSize: 44, mt: 6, mb: 1 }}>
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {message}
      </Typography>
      {action && (
        <Button
          variant="contained"
          size="large"
          fullWidth
          href={action.href}
          target="_blank"
          rel="noopener"
          sx={{ mt: 3 }}
        >
          {action.label}
        </Button>
      )}
    </Box>
  );
}
