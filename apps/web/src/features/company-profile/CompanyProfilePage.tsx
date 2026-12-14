import { Box, Typography } from "@mui/material";
import CompanyProfileForm from "./CompanyProfileForm";
import { useCompanyProfile } from "./queries";

export default function CompanyProfilePage() {
  const { data, isLoading, isError } = useCompanyProfile();

  if (isLoading) {
    return <Typography>Memuat profil...</Typography>;
  }

  if (isError) {
    return <Typography>Gagal memuat profil</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 720 }}>
      <Typography variant="h4">Profil Perusahaan</Typography>
      <Typography color="text.secondary">
        Dipakai di kop PDF, halaman invoice untuk customer, dan pesan WA.
      </Typography>

      {/* form baru dirender setelah data ada, jadi isian awalnya langsung benar */}
      <CompanyProfileForm initial={data ?? null} />
    </Box>
  );
}
