'use client';

import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { navLinks, NavLink } from "@/lib/nav-links";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
// import { UserRole } from "@/types/enums"; // Import UserRole enum

// This component renders the navigation links
const NavContent = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen);

  if (!user) return null;

  // --- CORRECTED FILTER LOGIC ---
  // We only need to filter based on the user's role.
  const filteredLinks = navLinks.filter(link => 
    link.roles.includes(user.role)
  );
  // ------------------------------

  return (
    <nav className="flex flex-col p-4">
      <h2 className="mb-4 text-lg font-semibold tracking-tight">
        {/* You can customize this title */}
        {user.role} Menu
      </h2>
      <div className="space-y-1">
        {/*
          REMOVED: The incorrect .filter() was removed from here.
          We now map directly over the correctly filteredLinks.
        */}
        {filteredLinks.map((link: NavLink) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              pathname === link.href
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            <link.icon className="mr-2 h-4 w-4" />
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

// Main Sidebar component handles both mobile and desktop views
export default function Sidebar() {
  const { isSidebarOpen, setSidebarOpen } = useUiStore();

  return (
    <>
      {/* Mobile Sidebar (using Sheet component) */}
      <div className="md:hidden">
        <Sheet open={isSidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-background">
        <NavContent />
      </aside>
    </>
  );
}