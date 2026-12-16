import AdminPanel from "../../components/admin/AdminPanel";
import { readContent } from "../../lib/content";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const data = await readContent();
  return <AdminPanel initial={data} />;
}
