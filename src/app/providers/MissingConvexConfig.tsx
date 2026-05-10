import { Database } from "lucide-react";

export function MissingConvexConfig() {
  return (
    <main className="config-screen">
      <div className="config-screen__card">
        <div className="config-screen__icon">
          <Database size={28} />
        </div>
        <h1>Thiếu Convex URL</h1>
        <p>
          App đã được tách dữ liệu sang Convex. Khi có database URL, thêm biến
          <code> VITE_CONVEX_URL</code> vào file môi trường rồi chạy lại dev server.
        </p>
      </div>
    </main>
  );
}
