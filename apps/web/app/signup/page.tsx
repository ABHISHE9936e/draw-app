"use client";

import {  FormEvent,useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
   const [error, setError] = useState(false);
 const router = useRouter();

  async function handleSignup(e: FormEvent): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setError(false);

    try {
      const response = await axios.post("http://localhost:3001/user/signup", {
        email: email,
        name,
        password,
      });
      const token = response.data.token;
      if (!token) {
        setError(true);
        return;
      }
      localStorage.setItem("token", token);
      setError(false);
      router.replace("/dashboard");
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }


  return (
    <div
    
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        backgroundColor: "#0F172A",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        width: "100%",
        padding: "16px",
        boxSizing: "border-box",
      }}
    >
            {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            borderRadius: "10px",
            backgroundColor: "rgba(239, 68, 68, 0.14)",
            border: "1px solid rgba(248, 113, 113, 0.4)",
            color: "#FCA5A5",
            fontSize: "13px",
            textAlign: "left",
            boxSizing: "border-box",
          }}
        >
          Invalid email . Try again.
        </div>
      )}
      <div
        style={{
          position: "fixed",
          top: "20px",
          right: "24px",
          padding: "6px 12px",
          borderRadius: "999px",
          backgroundColor: "rgba(79, 70, 229, 0.16)",
          border: "1px solid rgba(129, 140, 248, 0.35)",
          color: "#C7D2FE",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          zIndex: 10,
        }}
      >
        FREE DRAW
      </div>

      <form
      onSubmit={handleSignup}
        style={{
          width: "100%",
          maxWidth: "360px",
          padding: "20px",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "12px",
          backgroundColor: "#0B1220",
        }}
      >
        <div style={{ marginBottom: "16px" }}>
          <h1
            style={{
              margin: "0 0 4px 0",
              fontSize: "20px",
              fontWeight: 600,
              color: "#F8FAFC",
            }}
          >
            Draftboard
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              color: "#94A3B8",
            }}
          >
            Create your account to join live rooms.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            style={{
              width: "100%",
              maxWidth: "360px",
              padding: "12px 16px",
              fontSize: "16px",
              borderRadius: "10px",
              color: "#F8FAFC",
              backgroundColor: "#131A2A",
              border: "1px solid #E5E7EB",
              outline: "none",
              boxSizing: "border-box",
              transition:
                "transform 0.25s ease-in-out, background-color 0.25s ease-in-out",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#1E293B";
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#131A2A";
              e.currentTarget.style.transform = "scale(1)";
            }}
            placeholder="Name"
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            style={{
              width: "100%",
              maxWidth: "360px",
              padding: "12px 16px",
              fontSize: "16px",
              borderRadius: "10px",
              color: "#F8FAFC",
              backgroundColor: "#131A2A",
              border: "1px solid #E5E7EB",
              outline: "none",
              boxSizing: "border-box",
              transition:
                "transform 0.25s ease-in-out, background-color 0.25s ease-in-out",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#1E293B";
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#131A2A";
              e.currentTarget.style.transform = "scale(1)";
            }}
            placeholder="Email"
          />

          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "360px",
              boxSizing: "border-box",
              transition: "transform 0.25s ease-in-out",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              style={{
                width: "100%",
                padding: "12px 68px 12px 16px",
                fontSize: "16px",
                color: "#F8FAFC",
                borderRadius: "10px",
                backgroundColor: "#131A2A",
                border: "1px solid #E5E7EB",
                outline: "none",
                boxSizing: "border-box",
                transition: "background-color 0.25s ease-in-out",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#1E293B";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#131A2A";
              }}
              placeholder="Password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "#94A3B8",
                fontSize: "12px",
                cursor: "pointer",
                padding: "4px 6px",
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              maxWidth: "360px",
              padding: "12px 16px",
              color: "#F8FAFC",
              fontSize: "16px",
              borderRadius: "10px",
              border: "1px solid #d1d5db",
              outline: "none",
              boxSizing: "border-box",
              backgroundColor: "#4F46E5",
              cursor: "pointer",
              transition:
                "transform 0.25s ease-in-out, background-color 0.25s ease-in-out",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#4338CA";
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#4F46E5";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            Create account
          </button>
        </div>
      </form>
      <Link
        href="/signin"
        style={{
          color: "#DBEAFE",
          textDecoration: "underline",
          fontSize: "14px",
        }}
      >
        Already have an account? [Sign in]
      </Link>
    </div>
  );
}
