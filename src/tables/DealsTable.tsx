import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { Deal } from "../store/slices/dealsSlice";
import DeleteIcon from "@mui/icons-material/Delete";
import IconButton from "@mui/material/IconButton";
import CreateTwoToneIcon from "@mui/icons-material/CreateTwoTone";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useNavigate } from "react-router-dom";
import SendIcon from "@mui/icons-material/Send";
import { fetchDeals, sendDealEmail } from "../store/slices/dealsSlice";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Paper,
} from "@mui/material";
import dayjs from "dayjs";

import TableContainer from "@mui/material/TableContainer";
import { useEffect } from "react";

import { StyledTableCell, StyledTableRow } from "../components/StyledTable";
type DealsTableProps = {
  onEdit: (deal: Deal) => void;
  onDelete: (id: number) => void;
};
const DealsTable: React.FC<DealsTableProps> = ({ onEdit, onDelete }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { deals, loading, error } = useAppSelector((state) => state.deals);

  useEffect(() => {
    dispatch(fetchDeals());
  }, [dispatch]);
  if (loading) return <p>Loading deals…</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  return (
    <>
      {deals.length > 0 ? (
        <>
          <Typography variant="h4">Deals</Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <StyledTableCell>Deal No.</StyledTableCell>
                  <StyledTableCell>Deal Name</StyledTableCell>
                  <StyledTableCell>Contact Name</StyledTableCell>
                  <StyledTableCell>Email</StyledTableCell>
                  <StyledTableCell>Stage</StyledTableCell>
                  <StyledTableCell>Created</StyledTableCell>
                  <StyledTableCell>Closing</StyledTableCell>
                  <StyledTableCell>Actions</StyledTableCell>
                  <StyledTableCell>Send Mail</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {deals.map((deal: any) => (
                  <StyledTableRow key={deal.id}>
                    <TableCell>{deal.deal_prefix_number}</TableCell>
                    <TableCell>{deal.deal_name}</TableCell>
                    <TableCell>{deal.contact_name}</TableCell>
                    <TableCell>{deal.email_address}</TableCell>
                    <TableCell>{deal.stage}</TableCell>
                    <TableCell>
                      {deal.create_date
                        ? dayjs(deal.create_date).format("DD-MM-YYYY")
                        : ""}
                    </TableCell>
                    <TableCell>
                      {deal.close_date
                        ? dayjs(deal.close_date).format("DD-MM-YYYY")
                        : ""}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        aria-label="delete"
                        color="error"
                        onClick={() => onDelete(deal.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <IconButton
                        aria-label="update"
                        color="primary"
                        onClick={() => onEdit(deal)}
                      >
                        <CreateTwoToneIcon />
                      </IconButton>
                      <IconButton
                        aria-label="view"
                        color="success"
                        onClick={() => navigate(`/dashboard/deals/${deal.id}`)}
                      >
                        <OpenInNewIcon />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        aria-label="send"
                        color="primary"
                        onClick={() => dispatch(sendDealEmail(deal.id))}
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
          No Deals Available
        </Typography>
      )}
    </>
  );
};

export default DealsTable;
