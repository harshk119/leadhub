import * as React from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import Button from "@mui/material/Button";
import AddLookup from "../components/Lookups/AddLookup";
import LookupsTable from "../tables/LookupsTable";
import AddLookupValues from "../components/Lookups/AddLookupValues";
import LookupValuesTable from "../tables/LookupValuesTable";

export default function Lookup() {
  const [value, setValue] = React.useState("1");

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: "100%", typography: "body1" }}>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <TabList onChange={handleChange} aria-label="lab API tabs example">
            <Tab label="Lookups" value="1" />
            <Tab label="LookupS Values" value="2" />
          </TabList>
        </Box>
        <TabPanel value="1">
          <AddLookup></AddLookup>
          <LookupsTable></LookupsTable>
        </TabPanel>
        <TabPanel value="2">
          <AddLookupValues></AddLookupValues>
          <LookupValuesTable></LookupValuesTable>
        </TabPanel>
      </TabContext>
    </Box>
  );
}
