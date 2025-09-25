import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { role, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menus: Record<string, { label: string; to: string }[]> = {
    student: [
      { label: "Dashboard", to: "/student" },
      { label: "Feedback", to: "/student#feedback" },
    ],
    faculty: [
      { label: "Dashboard", to: "/faculty" },
      { label: "Mentorship", to: "/faculty#mentorship" },
    ],
    admin: [
      { label: "Overview", to: "/admin" },
      { label: "Data", to: "/admin#data" },
      { label: "Feedback", to: "/admin#feedback" },
    ],
  };

  const items = role ? menus[role] : [];

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/75 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-background/75">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <Link to={role ? `/${role}` : "/"} className="flex items-center gap-2 font-extrabold text-lg">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">E</span>
          <span>EduTrack</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {items.map((m) => (
            <Link key={m.to} to={m.to} className={`text-sm font-medium hover:text-primary ${location.pathname + location.hash === m.to ? "text-primary" : "text-foreground"}`}>
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {role && (
            <>
              <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent">
                <Bell className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-2 w-2 rounded-full bg-red-500" />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden sm:inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                    {user?.name ?? "User"} · {"studentId" in (user || {}) ? (user as any).studentId : "facultyId" in (user || {}) ? (user as any).facultyId : (user as any)?.adminId}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(role ? `/${role}` : "/")}>Profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate(role === "admin" ? "/admin#settings" : role === "faculty" ? "/faculty#mentorship" : "/student#feedback")}>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { logout(); navigate("/"); }}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          {!role && <Button onClick={() => navigate("/")}>Login</Button>}
        </div>
      </div>
    </header>
  );
}
