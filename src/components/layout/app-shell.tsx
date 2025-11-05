
"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Building,
  Zap,
  Landmark,
  CreditCard,
  Hammer,
  LogOut,
} from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarSeparator,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/auth/actions";
import { useFirebase } from "@/firebase";
import { Skeleton } from "../ui/skeleton";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/income", label: "Income", icon: TrendingUp },
  { href: "/materials", label: "Materials", icon: Hammer },
  { href: "/energy", label: "Energy", icon: Zap },
  { href: "/tax", label: "Tax", icon: Landmark },
  { href: "/bank-and-leasing", label: "Bank and Leasing", icon: CreditCard },
  { href: "/employees", label: "Employees", icon: Users },
];

function ProtectedAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4"></SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item, index) => (
              <React.Fragment key={item.href}>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    variant={pathname === item.href ? "solid" : "ghost"}
                    className="font-medium"
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {index < navItems.length - 1 && <SidebarSeparator />}
              </React.Fragment>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-2">
            <form action={signOut}>
                <Button variant="ghost" className="w-full justify-start">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </form>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="p-4 md:p-8">
        <div className="mb-6 flex items-center gap-4 md:hidden">
          <SidebarTrigger />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useFirebase();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    // If user is not loading and is not logged in, redirect to login page.
    // We also make sure we are not already on an auth page.
    if (!isUserLoading && !user && pathname !== '/login' && pathname !== '/signup') {
      router.push('/login');
    }
  }, [isUserLoading, user, router, pathname]);

  if (isUserLoading) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        </div>
    );
  }

  if (!user) {
    // Return null or a loading spinner while redirecting
    return null;
  }
  
  return <ProtectedAppShell>{children}</ProtectedAppShell>;
}
