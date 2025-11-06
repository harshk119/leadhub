import React from "react";
import { Box, Pagination } from "@mui/material";

type Props = {
  totalCount: number; // total rows
  page: number; // current page number
  rowsPerPage: number; // how many rows per page
  onPageChange: (page: number) => void;
};

const CustomPagination: React.FC<Props> = ({
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
}) => {
  const pageCount = Math.ceil(totalCount / rowsPerPage);

  if (pageCount <= 1) return null; // don't show if only 1 page

  return (
    <Pagination
      count={pageCount}
      page={page}
      onChange={(_, value) => onPageChange(value)}
      color="primary"
      shape="rounded"
    />
  );
};

export default CustomPagination;
