// import React from "react";
// import { useAppDispatch } from "../../../store/hooks";
// import { addActivity } from "../../../store/slices/dealActivities";
// import { useParams } from "react-router-dom";
// import DisplayAttachments from "../Display/DisplayAttachments";

// const AttachmentTab = () => {
//   const dispatch = useAppDispatch();
//   const { dealId } = useParams<{ dealId: string }>();

//   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (!e.target.files || e.target.files.length === 0) return;

//     const file = e.target.files[0];
//     const formData = new FormData();
//     formData.append("file", file);

//     // Upload file to backend
//     const res = await fetch("http://localhost:5000/api/upload", {
//       method: "POST",
//       body: formData,
//     });

//     if (!res.ok) {
//       alert("File upload failed");
//       return;
//     }

//     const data = await res.json();
//     const fileUrl = data.fileUrl; // /uploads/filename.ext

//     // Save activity in DB with file URL
//     dispatch(
//       addActivity({
//         deal_id: Number(dealId),
//         type: "attachment",
//         content: file.name,
//         attachment_url: fileUrl,
//       })
//     );
//   };

//   return (
//     <>
//     <div>
//       <input type="file" onChange={handleFileChange} />
//     </div>
//     <DisplayAttachments></DisplayAttachments>
//     </>
//   );
// };

// export default AttachmentTab;
import React from "react";
import { useAppDispatch } from "../../../store/hooks";
import { addActivity } from "../../../store/slices/dealActivities";
import { useParams } from "react-router-dom";
import DisplayAttachments from "../Display/DisplayAttachments";

const AttachmentTab = () => {
  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    dispatch(
      addActivity({
        deal_id: Number(dealId),
        type: "attachment",
        content: file.name,
        file, // 👈 send the File object
      })
    );
  };

  return (
    <>
      <input type="file" onChange={handleFileChange} />
      <DisplayAttachments />
    </>
  );
};

export default AttachmentTab;
