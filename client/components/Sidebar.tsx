import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface SidebarItem {
  to: string;
  label: string;
  icon?: React.ReactNode;
}

export default function Sidebar({ items }: { items: SidebarItem[] }) {
  const { pathname, hash } = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={cn("sticky top-16 h-[calc(100vh-4rem)] border-r bg-sidebar hidden md:flex flex-col transition-all", collapsed ? "w-16" : "w-60")}> 
      <div className="flex items-center justify-end p-2">
        <Button variant="ghost" size="icon" onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? "Expand" : "Collapse"}>
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
      <nav className="flex-1 px-2 py-2">
        {items.map((item) => {
          const active = pathname + hash === item.to || pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent",
                active ? "bg-accent text-accent-foreground" : "text-foreground",
              )}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
