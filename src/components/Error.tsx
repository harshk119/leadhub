import { Typography } from "@mui/material";

type Props = {
  message: string;
};
const Error: React.FC<Props> = ({ message }) => {
  return (
    <Typography variant="body1" color="error">
      {message}
    </Typography>
  );
};

export default Error;
