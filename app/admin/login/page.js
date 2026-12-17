"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) router.push("/admin");
    else setError((await res.json()).error || "Login failed");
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
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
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
