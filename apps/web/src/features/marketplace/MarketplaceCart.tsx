import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type KeyboardEvent } from "react";
import { formatRupiah } from "../../lib/format";
import type { CartLine } from "./types";

const ROW_GRID = {
  display: "grid",
  gap: 1,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "80px minmax(0, 1fr) 40px",
    md: "minmax(0, 1fr) 80px 130px 110px 40px",
  },
  gridTemplateAreas: {
    xs: `"name name remove" "qty price price" "subtotal subtotal subtotal"`,
    md: `"name qty price subtotal remove"`,
  },
};

type Actions = {
  onUpdate: (id: number, input: { qty?: number; price?: number }) => void;
  onRemove: (id: number) => void;
};

// isian disimpan pas keluar dari kolom / tekan Enter
function LineRow({ line, onUpdate, onRemove }: Actions & { line: CartLine }) {
  const [qty, setQty] = useState(String(line.qty));
  const [price, setPrice] = useState(String(line.price));
  const short = !line.supplier && line.qty > line.product.stock;

  function commit() {
    const nextQty = Number(qty);
    const nextPrice = Number(price);
    const input: { qty?: number; price?: number } = {};

    if (Number.isInteger(nextQty) && nextQty >= 1 && nextQty !== line.qty) {
      input.qty = nextQty;
    }
    if (
      Number.isInteger(nextPrice) &&
      nextPrice >= 0 &&
      nextPrice !== line.price
    ) {
      input.price = nextPrice;
    }

    if (input.qty !== undefined || input.price !== undefined) {
      onUpdate(line.id, input);
    } else {
      setQty(String(line.qty));
      setPrice(String(line.price));
    }
  }

  const enter = (e: KeyboardEvent) => {
    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
  };

  return (
    <Box sx={{ ...ROW_GRID, p: 1, borderRadius: 1, bgcolor: "action.hover" }}>
      <Box sx={{ gridArea: "name", minWidth: 0 }}>
        <Typography noWrap>{line.product.name}</Typography>
        <Typography
          variant="body2"
          color={short ? "error" : "text.secondary"}
          noWrap
        >
          {short ? `Stok cuma ${line.product.stock}` : line.adds}
        </Typography>
      </Box>
      <TextField
        size="small"
        type="number"
        label="Qty"
        value={qty}
        onChange={(e) => setQty(e.target.value)}
        onBlur={commit}
        onKeyDown={enter}
        sx={{ gridArea: "qty" }}
        slotProps={{ htmlInput: { min: 1 } }}
      />
      <TextField
        size="small"
        type="number"
        label="Harga/pcs"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        onBlur={commit}
        onKeyDown={enter}
        sx={{ gridArea: "price" }}
        slotProps={{
          htmlInput: { min: 0 },
          input: {
            startAdornment: (
              <InputAdornment position="start">Rp</InputAdornment>
            ),
          },
        }}
      />
      <Typography sx={{ gridArea: "subtotal", textAlign: "right" }}>
        {formatRupiah(line.subtotal)}
      </Typography>
      <IconButton
        aria-label={`Hapus ${line.product.name}`}
        onClick={() => onRemove(line.id)}
        sx={{ gridArea: "remove" }}
      >
        <DeleteOutlined />
      </IconButton>
    </Box>
  );
}

export default function MarketplaceCart({
  lines,
  onUpdate,
  onRemove,
}: Actions & { lines: CartLine[] }) {
  const groups = new Map<string, CartLine[]>();
  for (const line of lines) {
    const key = line.supplier ? `Dropship · ${line.supplier.name}` : "Gudang";
    groups.set(key, [...(groups.get(key) ?? []), line]);
  }

  if (lines.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
        Keranjang masih kosong. Tambah produk tiap ada pesanan masuk.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {[...groups].map(([title, groupLines]) => (
        <Box key={title}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "text.secondary",
              mb: 1,
            }}
          >
            {title === "Gudang" ? (
              <WarehouseOutlined fontSize="small" />
            ) : (
              <LocalShippingOutlined fontSize="small" />
            )}
            <Typography variant="body2">{title}</Typography>
          </Box>
          <Box sx={{ display: "grid", gap: 1 }}>
            {groupLines.map((line) => (
              <LineRow
                key={`${line.id}-${line.qty}-${line.price}`}
                line={line}
                onUpdate={onUpdate}
                onRemove={onRemove}
              />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
