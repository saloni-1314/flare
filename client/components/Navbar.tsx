import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { Button } from "@/components/ui/button";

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
            <div className="hidden sm:block text-sm text-muted-foreground mr-2">
              {user && ("studentId" in user || "facultyId" in user || "adminId" in user) ? (
                <span>
                  {user.name} · {"studentId" in user ? user.studentId : "facultyId" in user ? user.facultyId : user.adminId}
                </span>
              ) : null}
            </div>
          )}
          {role ? (
            <Button variant="outline" onClick={() => { logout(); navigate("/"); }}>Logout</Button>
          ) : (
            <Button onClick={() => navigate("/")}>Login</Button>
          )}
        </div>
      </div>
    </header>
  );
}
