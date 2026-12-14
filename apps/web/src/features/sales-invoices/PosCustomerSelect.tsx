import {
  Autocomplete,
  Box,
  Chip,
  createFilterOptions,
  TextField,
  Typography,
} from "@mui/material";
import type { CustomerOption } from "./types";

type Props = {
  customers: CustomerOption[];
  value: CustomerOption | null;
  onChange: (customer: CustomerOption | null) => void;
};

// bisa cari pakai nama atau no HP
const filterOptions = createFilterOptions<CustomerOption>({
  stringify: (option) => `${option.name} ${option.phone}`,
});

export default function PosCustomerSelect({
  customers,
  value,
  onChange,
}: Props) {
  return (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}
    >
      <Autocomplete
        sx={{ flex: 1, minWidth: 280 }}
        options={customers}
        value={value}
        filterOptions={filterOptions}
        getOptionLabel={(option) => option.name}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, customer) => onChange(customer)}
        renderOption={(props, option) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              <Box>
                <Typography>{option.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {option.phone}
                </Typography>
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField {...params} label="Customer" required autoFocus />
        )}
      />

      {value && (
        <Chip
          variant="outlined"
          color={value.defaultTermDays > 0 ? "warning" : "success"}
          label={
            value.defaultTermDays > 0
              ? `Tempo ${value.defaultTermDays} hari`
              : "Biasa lunas"
          }
        />
      )}
    </Box>
  );
}
