
"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Users,
  Building,
  Zap,
  Landmark,
  CreditCard,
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
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/income", label: "Income", icon: TrendingUp },
  { href: "/materials", label: "Materials", icon: TrendingDown },
  { href: "/energy", label: "Energy", icon: Zap },
  { href: "/tax", label: "Tax", icon: Landmark },
  { href: "/bank-and-leasing", label: "Bank and Leasing", icon: CreditCard },
  { href: "/employees", label: "Employees", icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="shrink-0">
              <Building className="h-5 w-5" />
            </Button>
            <div className="flex flex-col">
              <h2 className="text-lg font-semibold">Alpantek</h2>
              <p className="text-sm text-muted-foreground">FinTrack</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <React.Fragment key={item.href}>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    variant={pathname === item.href ? "solid" : "ghost"}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {item.label === "Income" && <SidebarSeparator />}
              </React.Fragment>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="p-4 md:p-8">
        <div className="flex items-center gap-4 mb-6">
            <SidebarTrigger className="md:hidden" />
            <div className="md:hidden flex items-center gap-2">
                <Building className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Alpantek FinTrack</h1>
            </div>
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
