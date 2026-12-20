import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  Users,
  Layers,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ChevronsLeft,
  Menu,
  ArrowUpRight,
  Sparkles,
  X,
  Check,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import type { CurrentProfile } from "@/lib/auth/profile";
import { signOut } from "@/lib/auth/sign-out";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useTeam } from "@/lib/team/context";
import { TODAY } from "@/lib/team/data";
import { Avatar, EditProfileDialog } from "./shared";
const navigation = [
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Team Planning", path: "/team-planning", icon: CalendarDays },
  { title: "My Schedule", path: "/my-schedule", icon: CalendarCheck },
  { title: "Colleagues", path: "/colleagues", icon: Users },
  { title: "Teams", path: "/teams", icon: Layers },
  { title: "Settings", path: "/settings", icon: Settings },
] as const;
export function AppShell({ children, profile }: { children: ReactNode; profile: CurrentProfile }) {
  const queryClient = useQueryClient();
  const items = profile.canManage
    ? [...navigation, { title: "Access requests", path: "/admin", icon: ShieldCheck } as const]
    : navigation;
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { notifications, clearNotifications, query, setQuery, employees, me } = useTeam();
  const path = useRouterState({ select: (router) => router.location.pathname });
  const workspaceName = me.team || "No team yet";
  const page = items.find((n) => n.path === path)?.title ?? "Dashboard";
  return (
    <div className="min-h-screen">
      <aside
        className={`app-sidebar ${collapsed ? "collapsed" : ""} ${mobile ? "mobile-open" : ""}`}
      >
        <Link to="/dashboard" className="flex h-[88px] shrink-0 items-center gap-2.5 px-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary">
            <Sparkles size={22} strokeWidth={2.2} />
          </span>
          {!collapsed && (
            <span className="brand text-[15px] font-extrabold">
              Worky<span className="ml-0.5 text-office-ink">.</span>
            </span>
          )}
        </Link>
        <div className="px-4">
          <Button variant="outline" className="mb-7 h-12 w-full justify-start gap-2.5" asChild>
            <Link to="/teams">
              <span className="flex size-6 shrink-0 items-center justify-center rounded bg-remote text-xs font-bold">
                {workspaceName.charAt(0).toUpperCase()}
              </span>
              {!collapsed && (
                <>
                  <span className="truncate text-xs" title={workspaceName}>
                    {workspaceName}
                  </span>
                  <ChevronDown className="ml-auto" />
                </>
              )}
            </Link>
          </Button>
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Workspace
            </p>
          )}
          <nav className="space-y-1.5">
            {items.map((item) => (
              <Button
                asChild
                variant="ghost"
                className="nav-item"
                data-active={path === item.path}
                key={item.path}
                title={collapsed ? item.title : undefined}
              >
                <Link to={item.path} onClick={() => setMobile(false)}>
                  <item.icon />
                  {!collapsed && <span className="text-[13px]">{item.title}</span>}
                </Link>
              </Button>
            ))}
          </nav>
        </div>
        <div className="mt-auto px-4 pb-4">
          {!collapsed && (
            <div className="mb-5 border-t px-3 pt-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
                <span className="size-2 rounded-full bg-trip-ink" />
                Better days, together.
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                A little visibility.
                <br />A lot more connection.
              </p>
            </div>
          )}
          <div className="flex items-center gap-2 border-t pt-4">
            <Avatar employee={me} size={35} />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{me.name}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{profile.email}</p>
              </div>
            )}
            {!collapsed && (
              <Button
                variant="ghost"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => signOut(queryClient)}
              >
                <LogOut />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => {
                setCollapsed(!collapsed);
                setMobile(false);
              }}
            >
              <ChevronsLeft className={collapsed ? "rotate-180" : ""} />
            </Button>
          </div>
        </div>
      </aside>
      <div className={`app-content ${collapsed ? "collapsed" : ""}`}>
        <header className="flex h-[76px] items-center justify-between gap-4 border-b bg-card px-9 max-md:px-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation"
              onClick={() => {
                setCollapsed(false);
                setMobile(!mobile);
              }}
            >
              {mobile ? <X /> : <Menu />}
            </Button>
            <span className="text-[13px] font-medium">{page}</span>
            <span className="desktop-label text-border">/</span>
            <span className="desktop-label text-xs text-muted-foreground">{workspaceName}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <input
                className="h-9 w-[228px] rounded-md border border-transparent bg-background pl-9 pr-4 text-xs outline-none focus:border-ring"
                placeholder="Search colleagues…"
                aria-label="Search colleagues"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <div className="panel absolute left-0 top-11 z-40 w-[280px] p-2">
                  {employees
                    .filter((e) => e.name.toLowerCase().includes(query.toLowerCase()))
                    .slice(0, 5)
                    .map((e) => (
                      <Button
                        asChild
                        key={e.id}
                        variant="ghost"
                        className="h-auto w-full justify-start py-2"
                      >
                        <Link to="/colleagues">
                          <Avatar employee={e} size={28} />
                          <span className="text-xs">{e.name}</span>
                          <ArrowUpRight className="ml-auto" />
                        </Link>
                      </Button>
                    ))}
                  {!employees.some((e) => e.name.toLowerCase().includes(query.toLowerCase())) && (
                    <p className="p-3 text-xs text-muted-foreground">No colleagues found</p>
                  )}
                </div>
              )}
            </div>
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-absence-ink" />
                )}
              </Button>
              {notificationsOpen && (
                <div className="panel popover-panel">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold">Notifications</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Mark all as read"
                      title="Mark all as read"
                      onClick={clearNotifications}
                    >
                      <Check />
                    </Button>
                  </div>
                  {notifications.map((notification, i) => (
                    <p
                      key={`${notification}-${i}`}
                      className="border-t py-3 text-xs leading-relaxed"
                    >
                      {notification}
                    </p>
                  ))}
                  {!notifications.length && (
                    <p className="py-3 text-sm text-muted-foreground">You're all caught up.</p>
                  )}
                </div>
              )}
            </div>
            <span className="h-6 border-r" />
            <Button
              variant="ghost"
              className="h-auto px-0"
              aria-label="My profile"
              onClick={() => setProfileOpen(true)}
            >
              <Avatar employee={me} size={33} />
              <ChevronDown className="hidden sm:block" />
            </Button>
          </div>
        </header>
        {children}
        <footer className="flex justify-between px-9 pb-6 pt-3 text-[10px] text-muted-foreground">
          <span>Worky · A good place to work together</span>
          <span className="hidden sm:block">Demo workspace · {format(TODAY, "MMMM yyyy")}</span>
        </footer>
      </div>
      {profileOpen && <EditProfileDialog onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
