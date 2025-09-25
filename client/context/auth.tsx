import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Role = "student" | "faculty" | "admin" | null;

export interface StudentProfile {
  role: "student";
  name: string;
  className: string;
  studentId: string;
  attendance?: number;
}

export interface FacultyProfile {
  role: "faculty";
  name: string;
  facultyId: string;
}

export interface AdminProfile {
  role: "admin";
  name: string;
  adminId: string;
}

export type User = StudentProfile | FacultyProfile | AdminProfile | null;

interface AuthContextValue {
  user: User;
  role: Role;
  loginStudent: (u: Omit<StudentProfile, "role">) => void;
  loginFaculty: (u: Omit<FacultyProfile, "role">) => void;
  loginAdmin: (u: Omit<AdminProfile, "role">) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "edutrack_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as User;
        setUser(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    role: user?.role ?? null,
    loginStudent: (u) => setUser({ ...u, role: "student" }),
    loginFaculty: (u) => setUser({ ...u, role: "faculty" }),
    loginAdmin: (u) => setUser({ ...u, role: "admin" }),
    logout: () => setUser(null),
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
