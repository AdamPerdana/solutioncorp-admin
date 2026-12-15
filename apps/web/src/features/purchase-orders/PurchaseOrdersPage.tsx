import AddOutlined from "@mui/icons-material/AddOutlined";
import {
  Box,
  Button,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router";
import { purchaseOrderDetailPath, ROUTES } from "../../config/routes";
import { useDebounce } from "../../lib/useDebounce";
import PurchaseOrdersList from "./PurchaseOrdersList";
import { usePurchaseOrders } from "./queries";
import type { PurchaseOrderStatus } from "./types";

export default function PurchaseOrdersPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PurchaseOrderStatus>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = usePurchaseOrders({
    search: debouncedSearch || undefined,
    status,
    page,
    limit,
  });

  let content;

  if (isLoading) {
    content = <Typography>Memuat purchase order...</Typography>;
  } else if (isError) {
    content = <Typography>Gagal memuat purchase order</Typography>;
  } else if (!data || data.data.length === 0) {
    content = <Typography>Belum ada purchase order</Typography>;
  } else {
    content = (
      <PurchaseOrdersList
        purchaseOrders={data.data}
        total={data.total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onOpen={(purchaseOrder) =>
          navigate(purchaseOrderDetailPath(purchaseOrder.id))
        }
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
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h4">Purchase Order</Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={() => navigate(ROUTES.purchaseOrderNew)}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Buat PO
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 3, mb: 2 }}>
        <TextField
          placeholder="Cari nomor PO atau supplier"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: { xs: "100%", sm: 280 } }}
        />

        {/* HP: 4 tombol dibagi rata selebar layar */}
        <ToggleButtonGroup
          value={status}
          exclusive
          size="small"
          sx={{
            width: { xs: "100%", sm: "auto" },
            "& .MuiToggleButton-root": { flex: { xs: 1, sm: "none" } },
          }}
          onChange={(_, value) => {
            if (value) {
              setStatus(value);
              setPage(1);
            }
          }}
        >
          <ToggleButton value="all">Semua</ToggleButton>
          <ToggleButton value="unpaid">Hutang</ToggleButton>
          <ToggleButton value="paid">Lunas</ToggleButton>
          <ToggleButton value="void">Batal</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {content}
    </Box>
  );
}
