// src/components/AuthForm.tsx
import React from "react";
import { Box, Button, Grid, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import FormTextField from "../components/Form/FormTextField";

export interface AuthFormField {
  name: string;
  label: string;
  type?: string;
}

interface AuthFormProps {
  title: string;
  fields: AuthFormField[];
  validationSchema: yup.AnyObjectSchema;
  onSubmit: (data: any) => void;
  submitText?: string;
}

const AuthForm: React.FC<AuthFormProps> = ({
  title,
  fields,
  validationSchema,
  onSubmit,
  submitText = "Submit",
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: fields.reduce((acc, field) => {
      acc[field.name] = "";
      return acc;
    }, {} as Record<string, string>),
  });

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Typography variant="h4" align="center" gutterBottom>
        {title}
      </Typography>

      <Grid container spacing={2}>
        {fields.map((field) => (
          <Grid size={12} key={field.name}>
            <FormTextField
              id={field.name}
              placeholder={field.label}
              type={field.type || "text"}
              {...register(field.name)}
              error={!!errors[field.name]}
              helperText={errors[field.name]?.message as string}
            />
          </Grid>
        ))}

        <Grid size={12}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{ mt: 1 }}
          >
            {submitText}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AuthForm;
