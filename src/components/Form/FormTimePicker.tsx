import React from "react";
import { Typography } from "@mui/material";
import { DesktopTimePicker } from "@mui/x-date-pickers/DesktopTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import  { Dayjs } from "dayjs";

type Props = {
  label: string;
  value: Dayjs | null; 
  onClear?: () => void;
  setData:(value: Dayjs | null)=>void,
  
}

const FormTimePicker: React.FC<Props> = ({ label,value,onClear,setData}) => {

  return (
    <>
      <Typography variant="subtitle2">{label}</Typography>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DesktopTimePicker
          value={value}
          onChange={(newValue) => setData(newValue)}
          slotProps={{
            textField: {
              size: "medium",
              sx: {
                mt: 0.5,
                width: "100%",
                "& .MuiInputBase-root": {
                  height: 42,
                },
              },
            },
            field: {
              clearable: true,
              onClear,
            },
          }}
          
        />
      </LocalizationProvider>
    </>
  );
};

export default FormTimePicker;
