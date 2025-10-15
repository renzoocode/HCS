"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });

      if (res.data.success) {
        const { token, user } = res.data.data;

        // Save token & role
        localStorage.setItem("token", token);
        localStorage.setItem("userRole", user.role);

        setMessage("Login successful!");

        // ✅ Redirect based on role
        setTimeout(() => {
          if (user.role === "admin") {
            router.push("/admin");
          } else {
            router.push("/dashboard");
          }
        }, 600);
      } else {
        setMessage(res.data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const goToRegister = () => {
    router.push("/auth/register");
  };

  return (
    <div className="container">
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label">Email:</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Password:</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button className="button" type="submit">
          Login
        </button>
      </form>

      {message && <p className="message">{message}</p>}

      <p style={{ marginTop: "15px" }}>
        Don't have an account?{" "}
        <button
          type="button"
          onClick={goToRegister}
          style={{
            color: "blue",
            background: "none",
            border: "none",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          Register here
        </button>
      </p>
    </div>
  );
}
