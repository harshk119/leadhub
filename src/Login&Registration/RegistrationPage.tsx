import React, { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Link,
  TextField,
  Button,
} from "@mui/material";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";

import AuthForm from "./AuthForm";
import { sendOtp, verifyOTP_And_Register } from "../store/slices/authSlice";

// ✅ Validation schema
const schema = yup.object({
  name: yup.string().required("Full name is required"),
  email: yup
    .string()
    .email("Enter a valid email")
    .required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

const RegistrationPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // ✅ fix here — now reading from state.auth
  const { otpLoading, registerLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const [formData, setFormData] = useState<any>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  // Step 1: Send OTP
  const handleRegistration = (data: any) => {
    setFormData(data);
    dispatch(sendOtp({ email: data.email }))
      .unwrap()
      .then(() => {
        setOtpSent(true);
      })
      .catch((err) => console.error("OTP Error:", err));
  };

  // Step 2: Verify OTP + Register
  const handleVerifyOtp = () => {
    if (!formData) return;
    dispatch(
      verifyOTP_And_Register({
        email: formData.email,
        otp,
        name: formData.name,
        password: formData.password,
      })
    )
      .unwrap()
      .then(() => {
        alert("🎉 Registration successful!");
        window.location.href = "/login"; // ✅ redirect properly
      })
      .catch((err) => console.error("Verification Error:", err));
  };

  return (
    <Container maxWidth="sm" sx={{ width: "35vw" }}>
      <Paper elevation={5} sx={{ padding: 4, mt: 8, borderRadius: 3 }}>
        {!otpSent ? (
          <AuthForm
            title="Create an Account"
            fields={[
              { name: "name", label: "Full Name" },
              { name: "email", label: "Email Address" },
              { name: "password", label: "Password", type: "password" },
              {
                name: "confirmPassword",
                label: "Confirm Password",
                type: "password",
              },
            ]}
            validationSchema={schema}
            onSubmit={handleRegistration}
            submitText={otpLoading ? "Sending OTP..." : "Register"}
          />
        ) : (
          <>
            <Typography variant="h5" align="center" gutterBottom>
              Enter OTP sent to {formData.email}
            </Typography>
            <TextField
              fullWidth
              label="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              sx={{ my: 2 }}
            />
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={handleVerifyOtp}
              disabled={otpLoading || registerLoading}
            >
              {registerLoading ? "Verifying..." : "Verify OTP & Register"}
            </Button>
          </>
        )}

        <Typography align="center" sx={{ mt: 2 }}>
          Already have an account?{" "}
          <Link href="/login" underline="hover">
            Login here
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
};

export default RegistrationPage;
