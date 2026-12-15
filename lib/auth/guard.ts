import { redirect } from "next/navigation";
import { isStaffRole } from "./roles";
import { getViewer } from "./viewer";

export async function requireStaff() {
  const { supabase, user, profile } = await getViewer();

  if (!user) {
    redirect("/login");
  }

  if (!profile || !isStaffRole(profile.role)) {
    redirect("/cliente");
  }

  return { supabase, user, profile };
}

export async function requireAdmin() {
  const { supabase, user, profile } = await getViewer();

  if (!user) {
    redirect("/login");
  }

  if (profile?.role !== "admin") {
    redirect("/admin");
  }

  return { supabase, user, profile };
}

export async function requireEventAccess(eventId: string) {
  const { supabase, user, profile } = await getViewer();

  if (!user) {
    redirect("/login");
  }

  const staff = isStaffRole(profile?.role);

  if (!staff) {
    const { data: membership } = await supabase
      .from("event_members")
      .select("event_id")
      .eq("event_id", eventId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!membership) {
      redirect("/dashboard");
    }
  }

  return { supabase, user, profile, isStaff: staff };
}
