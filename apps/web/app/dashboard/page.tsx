"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { AuthLoader } from "../components/comp";

export default function Dashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState(false);
  const [joinSlug, setJoinSlug] = useState("");
  const [createSlug, setCreateSlug] = useState("");
  const [creating, setCreating] = useState(false);

  async function createRoom(): Promise<void> {
    const trimmedSlug = createSlug.trim();
    if (!trimmedSlug) {
      setError(true);
      return;
    }

    setError(false);
    setCreating(true);

    try {
      const token = localStorage.getItem("token");
     
      await axios.post(
        "http://localhost:3001/room/create-room",
        { token, slug: trimmedSlug },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      router.replace(`/rooms/${encodeURIComponent(trimmedSlug)}`);
    } catch {
      setError(true);
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    if (!token) {
      setChecking(false);
      router.replace("/signin");
      return;
    }

    axios
      .get("http://localhost:3001/user/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then(() => {
        if (!active) return;
        setAuthorized(true);
      })
      .catch((err) => {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
        }
        setAuthorized(false);
        router.replace("/signin");
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, [router]);
  if (checking) {
    return <AuthLoader />;
  }

  if (!authorized) {
    return null;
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
          Something is Wrong please Check slug is correct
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

      <div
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
            ROOM AREA
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              color: "#94A3B8",
            }}
          >
            
            JOIN OR CREATE ROOM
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
            autoComplete="off"
            value={joinSlug}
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
            onChange={(e) => {
              setJoinSlug(e.target.value);
            }}
            placeholder="Join slug"
          />

          <button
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
            onClick={() => {
              const trimmed = joinSlug.trim();
              if (!trimmed) {
                setError(true);
                return;
              }
              setError(false);
              
              router.replace(`/rooms/${encodeURIComponent(trimmed)}`);
            }}
          >
            TO JOIN ROOM
          </button>
          <input
            type="text"
            autoComplete="off"
            value={createSlug}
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
            onChange={(e) => {
              setCreateSlug(e.target.value);
            }}
            placeholder="Create slug"
          />

          <button
            disabled={creating}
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
              cursor: creating ? "not-allowed" : "pointer",
              opacity: creating ? 0.7 : 1,
              transition:
                "transform 0.25s ease-in-out, background-color 0.25s ease-in-out",
            }}
            onMouseEnter={(e) => {
              if (creating) return;
              e.currentTarget.style.backgroundColor = "#4338CA";
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#4F46E5";
              e.currentTarget.style.transform = "scale(1)";
            }}
            onClick={() => {
              void createRoom();
            }}
          >
            {creating ? "Creating..." : "To create Room"}
          </button>
        </div>
      </div>
    </div>
  );
}