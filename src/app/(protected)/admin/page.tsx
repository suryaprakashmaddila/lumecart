import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminDashboardData } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const data = await getAdminDashboardData();

  return (
    <AdminShell
      adminProfile={data.adminProfile}
      metrics={data.metrics}
      orders={data.orders}
      users={data.users}
      wishlistInsights={data.wishlistInsights}
    />
  );
}
