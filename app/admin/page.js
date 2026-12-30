import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Alert, Box } from "@mui/material";
import AdminPanel from "../../components/admin/AdminPanel";
import { readContentForEdit } from "../../lib/content";
import { apiEnabled, apiFetch } from "../../lib/api";
import { COOKIE } from "../../lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (apiEnabled()) {
    // The middleware only checked the token's expiry; the API checks it properly.
    const token = (await cookies()).get(COOKIE)?.value;
    const me = await apiFetch("/auth/me", { token }).catch(() => null);
    if (me?.status === 401) redirect("/admin/login");
  }

  let data;
  try {
    data = await readContentForEdit();
  } catch (err) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Could not load the site content: {err.message}</Alert>
      </Box>
    );
  }
  return <AdminPanel initial={data} />;
}
