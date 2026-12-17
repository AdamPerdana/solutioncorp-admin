import { Box, Button, Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router";

type Props = {
  title: string;
  linkLabel: string;
  linkTo: string;
  empty: string;
  children: ReactNode[];
};

export default function TopList({
  title,
  linkLabel,
  linkTo,
  empty,
  children,
}: Props) {
  return (
    <Paper sx={{ p: 2, minWidth: 0, display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        <Button size="small" component={RouterLink} to={linkTo} color="inherit">
          {linkLabel}
        </Button>
      </Box>

      {children.length === 0 ? (
        <Typography color="text.secondary" variant="body2" sx={{ py: 2 }}>
          {empty}
        </Typography>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column" }}>{children}</Box>
      )}
    </Paper>
  );
}

type RowProps = {
  rank?: number;
  title: string;
  subtitle: string;
  value: string;
  valueNote?: string;
  valueColor?: string;
};

export function TopRow({
  rank,
  title,
  subtitle,
  value,
  valueNote,
  valueColor,
}: RowProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        py: 1,
        "&:not(:last-child)": { borderBottom: 1, borderColor: "divider" },
      }}
    >
      {rank !== undefined && (
        <Typography
          sx={{
            width: 18,
            color: "text.secondary",
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {rank}
        </Typography>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
      <Box sx={{ textAlign: "right", flexShrink: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: valueColor }}>
          {value}
        </Typography>
        {valueNote && (
          <Typography variant="caption" color="text.secondary">
            {valueNote}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
