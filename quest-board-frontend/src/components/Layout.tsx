import type { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { useAuth } from "../context/AuthContext";

export function Layout({ children, marketing = false }: { children: ReactNode; marketing?: boolean }) {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />
      <main className={`flex-1 ${isAuthenticated && !marketing ? "pb-20 lg:pb-0" : ""}`}>{children}</main>
      {marketing && <Footer />}
    </div>
  );
}
