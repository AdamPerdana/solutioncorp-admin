import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import PointOfSaleOutlined from "@mui/icons-material/PointOfSaleOutlined";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useState } from "react";
import FilterSelect from "../../components/FilterSelect";
import { useNavigate } from "react-router";
import { ROUTES, salesInvoiceDetailPath } from "../../config/routes";
import { useDebounce } from "../../lib/useDebounce";
import { useSalesInvoices } from "./queries";
import { PERIOD_LABEL, periodToRange, type SalesPeriod } from "./salesPeriod";
import SalesInvoicesList from "./SalesInvoicesList";
import type { SalesInvoiceStatusFilter } from "./types";

const STATUS_CHOICES: { value: SalesInvoiceStatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "scheduled", label: "Belum dikirim" },
  { value: "unpaid", label: "Belum bayar" },
  { value: "overdue", label: "Telat" },
  { value: "paid", label: "Lunas" },
  { value: "void", label: "Batal" },
];

// status yang biasanya dicari lintas tanggal
const ALL_DATES_STATUS: SalesInvoiceStatusFilter[] = [
  "scheduled",
  "unpaid",
  "overdue",
];

export default function SalesInvoicesPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SalesInvoiceStatusFilter>("all");
  const [period, setPeriod] = useState<SalesPeriod>("today");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useSalesInvoices({
    search: debouncedSearch || undefined,
    status,
    ...periodToRange(period),
    page,
    limit,
  });

  function handleStatusChange(value: SalesInvoiceStatusFilter) {
    setStatus(value);
    if (ALL_DATES_STATUS.includes(value)) setPeriod("all");
    setPage(1);
  }

  let content;

  if (isLoading) {
    content = <Typography>Memuat penjualan...</Typography>;
  } else if (isError) {
    content = <Typography>Gagal memuat penjualan</Typography>;
  } else if (!data || data.data.length === 0) {
    content = (
      <Typography color="text.secondary">
        Tidak ada penjualan untuk filter ini
      </Typography>
    );
  } else {
    content = (
      <SalesInvoicesList
        invoices={data.data}
        total={data.total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onOpen={(invoice) => navigate(salesInvoiceDetailPath(invoice.id))}
      />
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Typography variant="h4">Penjualan</Typography>
        <Button
          variant="contained"
          startIcon={<PointOfSaleOutlined />}
          onClick={() => navigate(ROUTES.pos)}
        >
          POS
        </Button>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          mt: 3,
          mb: 2,
        }}
      >
        <TextField
          placeholder="Cari nomor nota atau customer"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: { xs: "100%", sm: 280 } }}
        />
        <FilterSelect
          icon={<CalendarMonthOutlined />}
          value={period}
          options={Object.entries(PERIOD_LABEL).map(([value, label]) => ({
            value: value as SalesPeriod,
            label,
          }))}
          onChange={(value) => {
            setPeriod(value);
            setPage(1);
          }}
          sx={{ flex: { xs: 1, sm: "none" } }}
        />
        <FilterSelect
          label="Status"
          value={status}
          options={STATUS_CHOICES}
          onChange={handleStatusChange}
          sx={{ flex: { xs: 1, sm: "none" } }}
        />
      </Box>

      {content}
    </Box>
  );
}
