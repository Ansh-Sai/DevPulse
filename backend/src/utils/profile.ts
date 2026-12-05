export function toProfile(row: any) {
  const initials = String(row.name || "DevPulse").split(/\s+/).map((x: string) => x[0]).join("").toUpperCase().slice(0,2);
  return {
    id: row.id, name: row.name, email: row.email, role: row.role || "Workspace Owner",
    organization: row.organization || "Personal Workspace", timezone: row.timezone || "Asia/Kolkata",
    avatarInitials: initials || "DP", plan: row.plan || "Developer"
  };
}
