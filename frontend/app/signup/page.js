"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { signupUser } from "../../redux/slices/authSlice";
import { showError } from "../../lib/toast";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const isFormValid = useMemo(() => {
    const username = (formData.username || "").trim();
    const email = (formData.email || "").trim();
    const password = formData.password || "";
    const confirm = formData.confirmPassword || "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return (
      username.length > 0 &&
      emailRegex.test(email) &&
      password.length >= 6 &&
      password === confirm
    );
  }, [
    formData.username,
    formData.email,
    formData.password,
    formData.confirmPassword,
  ]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (formData.password !== formData.confirmPassword) {
        showError("Passwords do not match");
        return;
      }
      if (formData.password.length < 6) {
        showError("Password must be at least 6 characters");
        return;
      }

      try {
        const { confirmPassword, ...signupData } = formData;
        const result = await dispatch(signupUser(signupData)).unwrap();
        const { user } = result;
        if (user?.role === "admin") {
          router.push("/admin/dashboard");
        } else {
          router.push("/");
        }
      } catch (err) {
        console.error("Signup error caught in component:", err);
      }
    },
    [dispatch, formData, router]
  );

  return (
    <Container>
      <FormCard>
        <Title>Sign Up</Title>
        <Subtitle>Create your Smart Links account</Subtitle>

        <Form onSubmit={handleSubmit} noValidate>
          <FormGroup>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              aria-label="Username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              required
              autoComplete="username"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              aria-label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              autoComplete="email"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              aria-label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password (min 6 characters)"
              required
              autoComplete="new-password"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              aria-label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              autoComplete="new-password"
            />
          </FormGroup>

          <SubmitButton type="submit" disabled={loading || !isFormValid}>
            {loading ? "Creating account..." : "Sign Up"}
          </SubmitButton>
        </Form>

        <Footer>
          Already have an account? <StyledLink href="/login">Login</StyledLink>
        </Footer>
      </FormCard>
    </Container>
  );
}

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const FormCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #2c3e50;
  margin-bottom: 10px;
  text-align: center;
`;

const Subtitle = styled.p`
  color: #7f8c8d;
  text-align: center;
  margin-bottom: 30px;
`;

const ErrorMessage = styled.div`
  background: #fdeaea;
  color: #e74c3c;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
`;

const Input = styled.input`
  padding: 12px 15px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const SubmitButton = styled.button`
  padding: 14px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  transition: background 0.3s ease;
  margin-top: 10px;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #2980b9;
  }

  &:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
  }
`;

const Footer = styled.p`
  text-align: center;
  color: #7f8c8d;
  margin-top: 25px;
`;

const StyledLink = styled(Link)`
  color: #3498db;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;
