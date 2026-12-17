import { Box, Button, Link, Paper, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import {
  ROUTES,
  salesInvoiceDetailPath,
  type BackTo,
} from "../../config/routes";
import { formatDate, formatRupiah } from "../../lib/format";
import type { DeliveryOrder } from "./types";

const BACK_TO: BackTo = { path: ROUTES.deliveries, label: "Pengiriman" };

// HP: kartu bertumpuk, laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.5,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "90px minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1.2fr) 140px 140px",
  },
  gridTemplateAreas: {
    xs: `"customer date" "address address" "items items" "total total" "action action"`,
    md: `"date customer address items total action"`,
  },
};

function paymentLabel(order: DeliveryOrder) {
  if (order.paymentMethod === "TEMPO") return `Tempo ${order.termDays} hari`;
  return order.isPaid ? "Lunas" : "COD";
}

function itemsLabel(order: DeliveryOrder) {
  return order.items.map((item) => `${item.sku} ×${item.qty}`).join(", ");
}

type Props = {
  orders: DeliveryOrder[];
  onDeliver: (order: DeliveryOrder) => void;
};

// judul kolom cuma di laptop
export function DeliveriesHeader() {
  return (
    <Box
      sx={{
        ...ROW_GRID,
        display: { xs: "none", md: "grid" },
        px: 2,
        py: 1,
        color: "text.secondary",
        typography: "body2",
      }}
    >
      <span>Rencana</span>
      <span>Customer</span>
      <span>Alamat kirim</span>
      <span>Barang</span>
      <Box sx={{ textAlign: "right" }}>Total</Box>
      <span />
    </Box>
  );
}

export default function DeliveriesList({ orders, onDeliver }: Props) {
  return (
    <Paper>
      {orders.map((order) => {
        const late = order.group === "overdue";

        return (
          <Box
            key={order.id}
            sx={{
              ...ROW_GRID,
              px: 2,
              py: 1.5,
              borderBottom: 1,
              borderColor: "divider",
              "&:last-of-type": { borderBottom: 0 },
            }}
          >
            <Box
              sx={{ gridArea: "date", textAlign: { xs: "right", md: "left" } }}
            >
              <Typography variant="body2">{formatDate(order.date)}</Typography>
              {late && (
                <Typography variant="body2" color="error.main">
                  Telat {order.daysLate} hari
                </Typography>
              )}
            </Box>

            <Link
              component={RouterLink}
              to={salesInvoiceDetailPath(order.id)}
              state={{ backTo: BACK_TO }}
              sx={{ gridArea: "customer", fontWeight: 600 }}
              noWrap
            >
              {order.customerName}
            </Link>

            {/* alamat kirim khusus, kalau kosong pakai alamat customer */}
            <Typography
              variant="body2"
              color={order.shippingAddress ? "text.primary" : "text.secondary"}
              sx={{ gridArea: "address" }}
            >
              {order.shippingAddress ?? order.customerAddress ?? "—"}
            </Typography>

            <Typography variant="body2" sx={{ gridArea: "items" }}>
              {itemsLabel(order)}
            </Typography>

            <Box
              sx={{ gridArea: "total", textAlign: { xs: "left", md: "right" } }}
            >
              <Typography sx={{ fontWeight: 600 }}>
                {formatRupiah(order.total)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {paymentLabel(order)}
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={() => onDeliver(order)}
              sx={{ gridArea: "action", mt: { xs: 1, md: 0 } }}
            >
              Tandai terkirim
            </Button>
          </Box>
        );
      })}
    </Paper>
  );
}
