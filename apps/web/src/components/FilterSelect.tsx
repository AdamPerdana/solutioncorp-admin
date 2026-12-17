import ExpandMoreOutlined from "@mui/icons-material/ExpandMoreOutlined";
import {
  Box,
  Button,
  Menu,
  MenuItem,
  type SxProps,
  type Theme,
} from "@mui/material";
import { useState, type ReactNode } from "react";

export type FilterOption<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
  // tulisan kecil di depan, misal "Status"
  label?: string;
  icon?: ReactNode;
  sx?: SxProps<Theme>;
};

// dropdown filter yang dipakai di semua halaman daftar & laporan
export default function FilterSelect<T extends string>({
  value,
  options,
  onChange,
  label,
  icon,
  sx,
}: Props<T>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = options.find((option) => option.value === value);

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        startIcon={icon}
        endIcon={<ExpandMoreOutlined />}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          justifyContent: "space-between",
          minWidth: 180,
          height: 40,
          borderColor: "divider",
          fontWeight: 500,
          whiteSpace: "nowrap",
          "& .MuiButton-startIcon": { color: "primary.main" },
          ...sx,
        }}
      >
        <Box component="span" sx={{ flex: 1, textAlign: "left" }}>
          {label && (
            <Box component="span" sx={{ color: "text.secondary", mr: 0.75 }}>
              {label}
            </Box>
          )}
          {current?.label}
        </Box>
      </Button>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { minWidth: anchor?.offsetWidth } } }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === value}
            onClick={() => {
              setAnchor(null);
              onChange(option.value);
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
