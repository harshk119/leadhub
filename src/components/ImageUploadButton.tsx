import React, { useState } from "react";
import { Button, Typography } from "@mui/material";
type ImageUploadButtonProps = {
  onFileSelect: (file: File | null) => void;
};
const ImageUploadButton: React.FC<ImageUploadButtonProps> = ({
  onFileSelect,
}) => {
  const [image, setImage] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        onFileSelect(file); // store base64 preview
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please select a JPEG or PNG image only.");
    }
  };

  return (
    <>
      <input
        src={image}
        accept="image/png, image/jpeg" // 👈 restrict to PNG & JPEG
        style={{ display: "none" }}
        id="upload-image"
        type="file"
        onChange={handleImageChange}
      />

      <label htmlFor="upload-image">
        <Typography>Image</Typography>
        <Button
          variant="contained"
          component="span"
          sx={{ width: "20%", mt: 0.5 }}
        >
          Upload Image
        </Button>
      </label>

      {image && (
        <div style={{ marginTop: "10px" }}>
          <img
            src={image}
            alt="preview"
            style={{ maxWidth: "200px", borderRadius: 8 }}
          />
        </div>
      )}
    </>
  );
};

export default ImageUploadButton;
