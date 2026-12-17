import { Alert, Box, Paper, Snackbar, Typography } from "@mui/material";
import { useState } from "react";
import DeliverInvoiceDialog from "../../components/DeliverInvoiceDialog";
import DeliveriesList, { DeliveriesHeader } from "./DeliveriesList";
import { useDeliverOrder, useDeliveries } from "./queries";
import type { DeliveryGroup, DeliveryOrder } from "./types";

const GROUPS: { value: DeliveryGroup; label: string }[] = [
  { value: "overdue", label: "Telat" },
  { value: "today", label: "Hari ini" },
  { value: "tomorrow", label: "Besok" },
  { value: "later", label: "Nanti" },
];

function SummaryTile({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color?: string;
}) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" sx={{ color: count > 0 ? color : undefined }}>
        {count} pesanan
      </Typography>
    </Paper>
  );
}

export default function DeliveriesPage() {
  const [delivering, setDelivering] = useState<DeliveryOrder | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isError } = useDeliveries();
  const deliverMutation = useDeliverOrder();

  if (isLoading) return <Typography>Memuat pengiriman...</Typography>;
  if (isError || !data) {
    return <Typography>Gagal memuat pengiriman</Typography>;
  }

  const { summary, orders } = data;

  function closeDialog() {
    setDelivering(null);
    deliverMutation.reset();
  }

  return (
    <Box sx={{ maxWidth: 1100 }}>
      <Typography variant="h4">Pengiriman</Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr 1fr" },
          gap: 2,
          mt: 3,
        }}
      >
        <SummaryTile label="Telat" count={summary.overdue} color="error.main" />
        <SummaryTile label="Hari ini" count={summary.today} />
        <SummaryTile
          label="Besok & nanti"
          count={summary.tomorrow + summary.later}
        />
      </Box>

      {orders.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 3 }}>
          Tidak ada pesanan yang menunggu dikirim.
        </Typography>
      ) : (
        <Box sx={{ mt: 3 }}>
          <DeliveriesHeader />

          {GROUPS.map((group) => {
            const groupOrders = orders.filter((o) => o.group === group.value);
            const late = group.value === "overdue";

            return (
              <Box key={group.value} sx={{ mb: 2.5 }}>
                <Typography
                  sx={{ fontWeight: 600, mb: 1 }}
                  color={late && groupOrders.length > 0 ? "error" : undefined}
                >
                  {group.label} ({groupOrders.length})
                </Typography>

                {groupOrders.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Tidak ada
                  </Typography>
                ) : (
                  <DeliveriesList
                    orders={groupOrders}
                    onDeliver={setDelivering}
                  />
                )}
              </Box>
            );
          })}
        </Box>
      )}

      {delivering && (
        <DeliverInvoiceDialog
          open
          order={delivering}
          loading={deliverMutation.isPending}
          error={deliverMutation.error}
          onClose={closeDialog}
          onConfirm={(input) =>
            deliverMutation.mutate(
              { id: delivering.id, input },
              {
                onSuccess: () => {
                  setNotice(`${delivering.customerName} terkirim`);
                  closeDialog();
                },
              },
            )
          }
        />
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  );
}
