import RequireAdmin from "@/components/RequireAdmin";
import AdminPageContent from "@/components/AdminPageContent";

export default function AdminPage() {
  return (
    <RequireAdmin>
      <AdminPageContent />
    </RequireAdmin>
  );
}