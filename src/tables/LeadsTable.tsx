import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchLeads, sendEmail } from "../store/slices/leadsSlice";
import type { Lead } from "../store/slices/leadsSlice";
import { useEffect } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import IconButton from "@mui/material/IconButton";
import SendIcon from "@mui/icons-material/Send";
import CreateTwoToneIcon from "@mui/icons-material/CreateTwoTone";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Paper,
  Tab,
} from "@mui/material";
import dayjs from "dayjs";
type LeadssTableProps = {
  onEdit: (lead: Lead) => void;
  onDelete: (id: number) => void;
};
import TableContainer from "@mui/material/TableContainer";
import { StyledTableCell, StyledTableRow } from "../components/StyledTable";

const LeadsTable: React.FC<LeadssTableProps> = ({ onEdit, onDelete }) => {
  const dispatch = useAppDispatch();
  const { leads, loading, error } = useAppSelector((state) => state.leads);
  useEffect(() => {
    dispatch(fetchLeads());
  }, [dispatch]);
  // const getImageUrl = (filename?: string) => {
  //   if (!filename) return undefined;
  //   return `http://localhost:5000/uploads/${filename}`;
  // };
  if (loading) return <p>Loading leads</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  return (
    <>
      {leads.length > 0 ? (
        <>
          <Typography variant="h4">Leads</Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <StyledTableCell>Lead No.</StyledTableCell>
                  <StyledTableCell>Profile</StyledTableCell>
                  <StyledTableCell>Name</StyledTableCell>
                  <StyledTableCell>Role</StyledTableCell>
                  <StyledTableCell>Lead</StyledTableCell>
                  <StyledTableCell>Email</StyledTableCell>
                  <StyledTableCell>Company Name</StyledTableCell>
                  <StyledTableCell>Create Date</StyledTableCell>
                  <StyledTableCell>Actions</StyledTableCell>
                  <StyledTableCell>Send Mail</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.map((lead: any) => (
                  <StyledTableRow key={lead.id}>
                    <TableCell>{lead.lead_code}</TableCell>
                    <TableCell>
                      {lead.image && lead.image !== "null" ? (
                        <img
                          src={`http://localhost:5000/uploads/${lead.image}`}
                          style={{ width: 35, height: 35, borderRadius: "50%" }}
                        />
                      ) : null}
                    </TableCell>
                    <TableCell>{lead.name}</TableCell>
                    <TableCell>{lead.role}</TableCell>
                    <TableCell>{lead.lead}</TableCell>
                    <TableCell>{lead.email_address}</TableCell>

                    <TableCell>{lead.company_name}</TableCell>
                    <TableCell>
                      {lead.create_date
                        ? dayjs(lead.create_date).format("DD-MM-YYYY")
                        : ""}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        aria-label="delete"
                        color="error"
                        onClick={() => onDelete(lead.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <IconButton
                        aria-label="update"
                        color="primary"
                        onClick={() => onEdit(lead)}
                      >
                        <CreateTwoToneIcon />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        aria-label="send"
                        color="primary"
                        onClick={() => dispatch(sendEmail(lead.id))}
                      >
                        <SendIcon></SendIcon>
                      </IconButton>
                    </TableCell>
                  </StyledTableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ) : (
        <Typography variant="h6" color="textSecondary">
          No Leads Available
        </Typography>
      )}
    </>
  );
};
export default LeadsTable;
