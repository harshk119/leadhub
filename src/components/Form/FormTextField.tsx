// import React from "react";
// import { Typography, TextField, FormHelperText } from "@mui/material";

// type Props = {
//   label?: string;
//   placeholder?: string;
//   id?: string;
//   value?: string;
//   error?: boolean | undefined;
//   helperText?: string;
//   setData: (values: string) => void;
// };

// const FormTextField: React.FC<Props> = ({
//   label,
//   placeholder,
//   id,
//   value,
//   setData,
//   error,
//   helperText,
// }) => {
//   return (
//     <>
//       <Typography variant="subtitle2">{label}</Typography>
//       <TextField
//         placeholder={placeholder}
//         fullWidth
//         value={value}
//         error={error}
//         helperText={helperText}
//         variant="outlined"
//         sx={{
//           mt: 0.5,
//           "& .MuiInputBase-root": {
//             height: 42,
//           },
//         }}
//         onChange={(e) => setData(e.target.value)}
//         id={id}
//       />
//     </>
//   );
// };

// export default FormTextField;
import React from "react";
import { Typography, TextField } from "@mui/material";
import type { TextFieldProps } from "@mui/material";

type Props = {
  label?: string;
  setData?: (value: string) => void;
} & TextFieldProps;

const FormTextField: React.FC<Props> = ({
  label,
  setData,
  onChange,
  value,
  ...rest
}) => {
  return (
    <>
      {label && <Typography variant="subtitle2">{label}</Typography>}
      <TextField
        {...rest}
        value={value}
        fullWidth
        variant="outlined"
        sx={{
          mt: 0.5,
          "& .MuiInputBase-root": {
            height: 42,
          },
        }}
        onChange={(e) => {
          onChange?.(e);
          setData?.(e.target.value);
        }}
      />
    </>
  );
};

export default FormTextField;
