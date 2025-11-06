import React from "react";
import {
  Typography,
  FormControl,
  Select,
  MenuItem,
  useTheme,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
interface Option {
  value: string;
  label: string;
}

type Props = {
  label?: string;
  options?: Option[];
  defaultValue?: string;

  id: string;
  value: string;
  setData: (value: string) => void;
  error?: boolean;
  helperText?: string;
};

const FormSelect: React.FC<Props> = ({
  label,
  options = [],
  defaultValue,
  id,
  setData,
  value,
  error,
  helperText,
}) => {
  const theme = useTheme();

  const handleChange = (event: SelectChangeEvent<string>) => {
    setData(event.target.value);
  };
  return (
    <>
      <Typography variant="subtitle2">{label ? label : ""}</Typography>
      <FormControl fullWidth sx={{ mt: label ? 0 : 2.7 }}>
        <Select
          onChange={handleChange}
          id={id}
          value={value}
          error={error}
          defaultValue={defaultValue}
          displayEmpty
          sx={{
            mt: 0.5,
            height: 42,
            color:
              (value || "").length === 0 ? "text.disabled" : "text.primary",
          }}
          renderValue={(selected) =>
            !selected ? <p>Select {label?.toLowerCase()}</p> : selected
          }
        >
          {helperText && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
              {helperText}
            </Typography>
          )}
          <MenuItem disabled value="">
            <em>Select {label}</em>
          </MenuItem>
          {/* {options.map((opt) => (
            <MenuItem
              key={opt}
              value={opt}
              style={{
                fontWeight:
                  value === opt
                    ? theme.typography.fontWeightMedium
                    : theme.typography.fontWeightRegular,
              }}
            >
              {opt}
            </MenuItem>
          ))} */}
          {options.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </>
  );
};

export default FormSelect;
