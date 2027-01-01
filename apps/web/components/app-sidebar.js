"use client";

import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import {
  ArrowLeftRight,
  Blocks,
  Bot,
  Briefcase,
  ChevronsUpDown,
  FlaskConical,
  Heart,
  Landmark,
  LineChart,
  LogOut,
  Package,
  Route,
  Settings,
  ShieldCheck,
  Target,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ComingSoonDialog } from "@/components/coming-soon-dialog";
import { MiddleEllipsis } from "@/components/middle-ellipsis";
import { SettingsDialog } from "@/components/settings-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { usePermissions } from "@/src/hooks/usePermissions";
import { useTranslations } from "@/src/hooks/useTranslations";
import { clearAdminPasswordUnlock } from "@/src/lib/admin-password";
import { setTestnet, useTestnet } from "@/src/lib/environment";
import { clearWalletAuth } from "@/src/lib/ton-proof";

export function AppSidebar() {
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();
  const [mounted, setMounted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const testnet = useTestnet();
  const [comingSoonSection, setComingSoonSection] = useState(null);
  const userFriendlyAddress = useAppWallet();
  const pathname = usePathname();
  const { t } = useTranslations();
  const { can, canAnyAdmin } = usePermissions();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleTestnetChange = (checked) => {
    setTestnet(checked === true);
  };

  const handleDisconnect = async () => {
    localStorage.removeItem("lastPage");
    clearWalletAuth();
    clearAdminPasswordUnlock();
    try {
      await tonConnectUI?.disconnect();
    } catch (error) {
      console.error("Disconnect error:", error);
    }
    window.location.href = "/auth";
  };

  const navItems = [
    {
      href: "/",
      label: t("sidebar.payments"),
      icon: ArrowLeftRight,
      perm: ["transactions", "read"],
    },
    {
      href: "/wallets",
      label: t("sidebar.wallets"),
      icon: Landmark,
      perm: ["projects", "read"],
    },
    {
      href: "/balance",
      label: t("sidebar.balance"),
      icon: Wallet,
      perm: ["projects", "read"],
    },
    {
      href: "/statistic",
      label: t("sidebar.statistic"),
      icon: LineChart,
      perm: ["transactions", "read"],
    },
    {
      href: "/products",
      label: t("sidebar.products"),
      icon: Package,
      perm: ["products", "read"],
      comingSoon: true,
    },
    {
      href: "/services",
      label: t("sidebar.services"),
      icon: Briefcase,
      perm: ["services", "read"],
      comingSoon: true,
    },
    {
      href: "/widgets",
      label: t("sidebar.widgets"),
      icon: Blocks,
      perm: ["projects", "read"],
    },
    {
      href: "/routing",
      label: t("sidebar.routing"),
      icon: Route,
      perm: ["projects", "read"],
    },
    {
      href: "/fundraising",
      label: t("sidebar.fundraising"),
      icon: Target,
      comingSoon: true,
    },
    {
      href: "/donations",
      label: t("sidebar.donations"),
      icon: Heart,
      comingSoon: true,
    },
    ...(canAnyAdmin
      ? [
          {
            href: "/chat",
            label: t("sidebar.aiChat"),
            icon: Bot,
          },
          {
            href: "/admin",
            label: t("sidebar.admin"),
            icon: ShieldCheck,
          },
        ]
      : []),
  ].filter((item) => !item.perm || can(item.perm[0], item.perm[1]));

  return (
    <Sidebar
      className="z-50 border-r-0! [&_[data-sidebar=sidebar]]:!bg-background"
      collapsible="icon"
    >
      <SidebarHeader className="p-2 pb-0">
        <div className="mt-1.5 flex h-8 min-w-0 items-center gap-2 pl-2 pr-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Link
            href="/"
            className="flex h-full min-w-0 flex-1 items-center gap-2"
          >
            <Image
              src="/shortLogo.svg"
              width={32}
              height={32}
              alt="Red Diamond Pay"
              unoptimized
              className="size-7 shrink-0"
            />
            <div className="flex h-6 min-w-0 flex-1 items-center overflow-hidden py-1 group-data-[collapsible=icon]:hidden">
              <Image
                src="/logo.svg"
                width={106}
                height={12}
                alt="Red Diamond Pay"
                unoptimized
                className="h-3 w-auto max-w-full object-contain object-left dark:invert"
              />
            </div>
          </Link>
          {mounted && (
            <button
              type="button"
              onClick={() => setTestnet(!testnet)}
              title={t(
                testnet ? "sidebar.switchToMainnet" : "sidebar.switchToTestnet",
              )}
              className={cn(
                "shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide transition-colors group-data-[collapsible=icon]:hidden",
                testnet
                  ? "bg-warning/15 text-warning hover:bg-warning/25"
                  : "bg-muted text-muted-foreground hover:bg-muted-foreground/15",
              )}
            >
              {t(testnet ? "sidebar.testnet" : "sidebar.mainnet")}
            </button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {navItems.map(({ href, label, icon: Icon, comingSoon }) => (
              <SidebarMenuItem key={href}>
                {comingSoon
                  ? <SidebarMenuButton
                      type="button"
                      tooltip={label}
                      onClick={() => setComingSoonSection(label)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Icon />
                      <span className="group-data-[collapsible=icon]:hidden">
                        {label}
                      </span>
                    </SidebarMenuButton>
                  : <SidebarMenuButton
                      asChild
                      isActive={pathname === href}
                      tooltip={label}
                    >
                      <Link href={href}>
                        <Icon />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {label}
                        </span>
                      </Link>
                    </SidebarMenuButton>}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="rounded-2xl group-data-[collapsible=icon]:rounded-md data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                >
                  <div
                    className={cn(
                      "flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-md",
                      wallet?.imageUrl
                        ? "bg-transparent"
                        : "bg-wallet-avatar text-wallet-avatar-foreground",
                    )}
                  >
                    {wallet?.imageUrl
                      ? <Image
                          src={wallet.imageUrl}
                          alt={wallet.name || t("sidebar.wallet")}
                          width={32}
                          height={32}
                          unoptimized
                          className="size-8 object-contain"
                        />
                      : <Wallet className="size-4" />}
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-medium">
                      {t("sidebar.wallet")}
                    </span>
                    <span
                      className={cn(
                        "block text-xs text-muted-foreground",
                        userFriendlyAddress && "font-mono tabular-nums",
                      )}
                    >
                      {mounted
                        ? userFriendlyAddress
                          ? <MiddleEllipsis value={userFriendlyAddress} />
                          : t("sidebar.notConnected")
                        : "—"}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4 text-muted-foreground transition-colors group-hover/menu-button:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                side="top"
                sideOffset={8}
                className="w-60 rounded-2xl border border-border bg-card p-1 shadow-sm ring-0!"
              >
                <DropdownMenuItem
                  onSelect={() => setSettingsOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg p-1.5 text-sm"
                >
                  <Settings className="size-3.5 shrink-0" />
                  <span>{t("sidebar.settings")}</span>
                </DropdownMenuItem>

                <DropdownMenuCheckboxItem
                  checked={testnet}
                  onCheckedChange={handleTestnetChange}
                  onSelect={(event) => event.preventDefault()}
                  className="rounded-lg"
                >
                  <FlaskConical className="size-3.5 shrink-0" />
                  <span>{t("sidebar.testnet")}</span>
                </DropdownMenuCheckboxItem>

                <DropdownMenuItem
                  variant="destructive"
                  onSelect={handleDisconnect}
                  className="flex items-center gap-1.5 rounded-lg p-1.5 text-sm"
                >
                  <LogOut className="size-3.5 shrink-0" />
                  <span>{t("sidebar.logout")}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    Alt ⌃ Q
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
        <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      </SidebarFooter>

      <ComingSoonDialog
        open={Boolean(comingSoonSection)}
        onOpenChange={(open) => !open && setComingSoonSection(null)}
        section={comingSoonSection}
      />
    </Sidebar>
  );
}
