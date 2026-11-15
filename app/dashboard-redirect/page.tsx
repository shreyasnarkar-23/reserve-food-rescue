import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function DashboardRedirectPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  switch (user.role) {
    case "DONOR":
      redirect("/donor");
    case "RECEIVER":
      redirect("/receiver");
    case "DELIVERY_PARTNER":
      redirect("/rider");
    case "ADMIN":
      redirect("/admin");
    default:
      redirect("/");
  }
}
