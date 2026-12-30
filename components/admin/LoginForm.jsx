"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import { apiEnabled, apiFetch, apiError, saveToken } from "../../lib/api";

// Login through MLL_WEB_API: one account per admin (email + password), checked by the API from the
// browser (POST NEXT_PUBLIC_API_URL/api/v1/auth/login). Without the API: the shared password.
async function login(withEmail, email, password) {
  if (!withEmail) {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Login failed");
    return;
  }
  const res = await apiFetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (res.status >= 500) throw await apiError(res);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Login failed (${res.status})`);
  saveToken(json.token, json.expiresAt);
}

export default function LoginForm() {
  const withEmail = apiEnabled();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(withEmail, email, password);
      router.push("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
      <Card sx={{ width: "100%", maxWidth: 380 }} elevation={2}>
        <Box sx={{ bgcolor: "#1d2327", display: "flex", justifyContent: "center", py: 1 }}>
          <Box component="img" src="/logo1.png" alt="Mahindra Logistics" sx={{ display: "block", height: 72, width: "auto" }} />
        </Box>
        <CardContent component="form" onSubmit={submit} sx={{ p: 4, display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "primary.main" }}>
            <LockIcon />
            <Typography variant="h5" component="h1">Admin login</Typography>
          </Box>
          {withEmail && (
            <TextField
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              required
              fullWidth
            />
          )}
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus={!withEmail}
            required
            fullWidth
          />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
