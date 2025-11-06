// // import React from "react";
// // import { useAppDispatch, useAppSelector } from "../../../store/hooks";
// // import { Typography, Box, Link } from "@mui/material";
// // import { fetchActivities } from "../../../store/slices/dealActivities";
// // import { useParams } from "react-router-dom";
// // import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
// // import ImageIcon from "@mui/icons-material/Image";
// // import AccessTimeIcon from "@mui/icons-material/AccessTime";

// // const DisplayAttachments = () => {
// //   const dispatch = useAppDispatch();
// //   const { activities, loading, error } = useAppSelector(
// //     (state) => state.dealActivities
// //   );
// //   const { dealId } = useParams<{ dealId: string }>();

// //   React.useEffect(() => {
// //     if (dealId) {
// //       dispatch(fetchActivities({ dealId: Number(dealId), type: "attachment" }));
// //     }
// //   }, [dispatch, dealId]);

// //   if (loading) return <p>Loading Attachments...</p>;
// //   if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

// //   return (
// //     <>
// //       {activities.map((att: any) => (
// //         <Box
// //           key={att.id}
// //           sx={{
// //             mt: 2,
// //             px: 2,
// //             py: 1.5,
// //             backgroundColor: "whitesmoke",
// //             borderRadius: 2,
// //             wordBreak: "break-word",
// //             overflowWrap: "break-word",
// //           }}
// //         >
// //           <Typography sx={{ fontSize: 16, fontWeight: 500 }}>
// //             {att.content}
// //           </Typography>

// //           {att.attachment_url && (
// //             <Box sx={{ mt: 1 }}>
// //               {att.attachment_url.match(/\.(jpeg|jpg|png|gif)$/i) ? (
// //                 <img
// //                   src={`http://localhost:5000${att.attachment_url}`}
// //                   alt="attachment"
// //                   style={{ maxWidth: "200px", borderRadius: "8px" }}
// //                 />
// //               ) : (
// //                 <Link
// //                   href={`http://localhost:5000${att.attachment_url}`}
// //                   target="_blank"
// //                   rel="noopener noreferrer"
// //                   sx={{ display: "flex", alignItems: "center", gap: 1 }}
// //                 >
// //                   <InsertDriveFileIcon />
// //                   Open File
// //                 </Link>
// //               )}
// //             </Box>
// //           )}

// //           <Typography sx={{ fontSize: 14, color: "gray", mt: 0.5 }}>
// //             <AccessTimeIcon sx={{ fontSize: 14, mr: 0.5 }} />
// //             {att.date} at {att.time} by {att.created_by}
// //           </Typography>
// //         </Box>
// //       ))}
// //     </>
// //   );
// // };

// // export default DisplayAttachments;
// import React, { useEffect } from "react";
// import { useAppDispatch, useAppSelector } from "../../../store/hooks";
// import { fetchActivities } from "../../../store/slices/dealActivities";
// import { useParams } from "react-router-dom";
// import { Box, Typography, Link } from "@mui/material";
// import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";

// const DisplayAttachments = () => {
//   const dispatch = useAppDispatch();
//   const { activities, loading, error } = useAppSelector(
//     (state) => state.dealActivities
//   );
//   const { dealId } = useParams<{ dealId: string }>();

//   useEffect(() => {
//     if (dealId)
//       dispatch(fetchActivities({ dealId: Number(dealId), type: "attachment" }));
//   }, [dispatch, dealId]);

//   if (loading) return <p>Loading attachments...</p>;
//   if (error) return <p style={{ color: "red" }}>{error}</p>;

//   return (
//     <>
//       {activities.map((att: any) => (
//         <Box
//           key={att.id}
//           sx={{ mt: 2, p: 2, bgcolor: "whitesmoke", borderRadius: 2 }}
//         >
//           {att.attachment_url && (
//             <>
//               {att.attachment_url.match(/\.(jpeg|jpg|png|gif)$/i) ? (
//                 <img
//                   src={`http://localhost:5000${att.attachment_url}`}
//                   alt={att.content}
//                   style={{ maxWidth: 200 }}
//                 />
//               ) : (
//                 <Link
//                   href={`http://localhost:5000${att.attachment_url}`}
//                   target="_blank"
//                   rel="noopener"
//                 >
//                   <InsertDriveFileIcon /> Open File
//                 </Link>
//               )}
//             </>
//           )}
//           <Typography sx={{ fontSize: 12, color: "gray" }}>
//             <AccessTimeIcon sx={{ fontSize: 12, mr: 0.5 }} />
//             {att.date} at {att.time} by {att.created_by}
//           </Typography>
//         </Box>
//       ))}
//     </>
//   );
// };

// export default DisplayAttachments;
import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchActivities } from "../../../store/slices/dealActivities";
import { useParams } from "react-router-dom";
import { Box, Typography, Link } from "@mui/material";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const DisplayAttachments = () => {
  const dispatch = useAppDispatch();
  const { activities, loading, error } = useAppSelector(
    (state) => state.dealActivities
  );
  const { deal_id } = useParams<{ deal_id: string }>();

  useEffect(() => {
    if (deal_id)
      dispatch(
        fetchActivities({ dealId: Number(deal_id), type: "attachment" })
      );
  }, [dispatch, deal_id]);

  if (loading) return <p>Loading attachments...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <>
      {activities.map((att: any) => (
        <Box
          key={att.id}
          sx={{ mt: 2, p: 2, bgcolor: "whitesmoke", borderRadius: 2 }}
        >
          {att.attachment_url ? (
            att.attachment_url.match(/\.(jpeg|jpg|png|gif)$/i) ? (
              <img
                src={`http://localhost:5000${att.attachment_url}`}
                alt={att.content}
                style={{ maxWidth: 200 }}
              />
            ) : (
              <Link
                href={`http://localhost:5000${att.attachment_url}`}
                target="_blank"
                rel="noopener"
              >
                <InsertDriveFileIcon /> Open File
              </Link>
            )
          ) : null}

          <Typography sx={{ fontSize: 12, color: "gray", mt: 1 }}>
            <AccessTimeIcon sx={{ fontSize: 12, mr: 0.5 }} />
            {att.date} at {att.time} by {att.created_by}
          </Typography>
        </Box>
      ))}
    </>
  );
};

export default DisplayAttachments;
