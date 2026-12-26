"use client";

import React, { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarRail,
  useSidebar,
} from "@geiger/ui";
import { PanelLeft, ChevronLeft, ExternalLink } from "lucide-react";
import { SidebarOption } from "../sidebar_option";
import { useProject } from "@/context/project-context";
import { useVisibleProjectNav } from "@/lib/hooks/use-visible-project-nav";
import { isDemoMode } from "@/supabase/demo/demo-mode";
import { Button } from "@geiger/ui";

// Shows the product label, like the topbar, so a suite-shared project name doesn't read as another app.
function MobileSidebarHeader({ label }) {
  const { isMobile } = useSidebar();

  if (!isMobile) {
    return null;
  }

  return (
    <SidebarHeader className="p-0 border-b border-sidebar-border">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded flex items-center justify-center shrink-0">
            <img
              src="/logo1.svg"
              alt=""
              className="geiger-logo w-5 h-5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.parentElement.innerHTML =
                  '<div class="w-2 h-2 bg-foreground rounded-full"></div>';
              }}
            />
          </div>
          <span className="text-foreground font-semibold text-sm truncate max-w-full">
            {label}
          </span>
        </div>
      </div>
    </SidebarHeader>
  );
}

export function ProjectSidebar({
  label = "Flow",
  activeTab = "Overview",
  onTabChange = () => {},
  subMenuMode = "dropdown",
}) {
  const { toggleSidebar, setOpenMobile } = useSidebar();

  // The frame stays mounted between tabs, so the phone menu has to be closed here.
  const openTab = (title) => {
    setOpenMobile(false);
    onTabChange(title);
  };
  const { project } = useProject();
  const [activeMenu, setActiveMenu] = useState("main");
  const [expandedItems, setExpandedItems] = useState({});

  // Addon entries merged in, then narrowed to what this user kept in
  // Settings → Navigation. The Settings submenu is filtered on the same pass, so
  // a hidden settings tab disappears with it.
  const { nav: mergedNav, settingsNav } = useVisibleProjectNav();

  // A group is open when the user has toggled it, else when one of its children
  // is the active tab — so a deep link into a submenu opens its parent.
  const isGroupExpanded = (item) =>
    expandedItems[item.title] ??
    Boolean(item.subItems?.some((sub) => sub.title === activeTab));

  const toggleExpand = (item) => {
    const next = !isGroupExpanded(item);
    setExpandedItems((prev) => ({ ...prev, [item.title]: next }));
  };

  return (
    <Sidebar
      collapsible="icon"
      className="bg-sidebar border-r border-sidebar-border text-sidebar-foreground"
    >
      <MobileSidebarHeader label={label} />
      <SidebarContent className="space-y-2 relative flex-1 overflow-hidden bg-sidebar">
        <div
          className={`absolute inset-0 w-full h-full bg-sidebar transition-transform duration-300 ease-in-out ${
            activeMenu === "main" ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="h-full overflow-y-auto overflow-x-hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {mergedNav.map((item) => (
                    <SidebarOption
                      key={item.addonId ? `addon-${item.addonId}` : item.title}
                      title={item.title}
                      icon={item.icon}
                      iconColor={item.iconColor}
                      isActive={
                        activeTab === item.title && activeMenu === "main"
                      }
                      subItems={
                        subMenuMode === "dropdown"
                          ? item.hasSubmenu
                            ? settingsNav
                            : item.subItems || null
                          : null
                      }
                      isExpanded={isGroupExpanded(item)}
                      onToggle={() => toggleExpand(item)}
                      activeSubTab={activeTab}
                      onClick={(subTitle) => {
                        // A submenu child passes its own title; a leaf passes nothing.
                        if (typeof subTitle === "string" && subTitle) {
                          openTab(subTitle);
                          return;
                        }
                        if (subMenuMode === "slide" && item.hasSubmenu) {
                          setExpandedItems({});
                          setActiveMenu(item.title.toLowerCase());
                          if (item.title === "Settings") {
                            openTab("General");
                          }
                          return;
                        }
                        // Issues opens the standalone tracker in a new tab; the demo playground has no real project, so it stays in-app.
                        if (item.title === "Issues" && project?.id && !isDemoMode()) {
                          window.open(
                            `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/it/${project.id}`,
                            "_blank",
                            "noopener,noreferrer",
                          );
                          return;
                        }
                        setExpandedItems({});
                        openTab(item.title);
                      }}
                      badge={item.badge}
                      action={
                        // Grounding hosts the chat workspace, which also runs
                        // standalone at /chat/<project>. The row still opens it
                        // in-app; this pops it into its own tab.
                        item.title === "Grounding" && project?.id && !isDemoMode() ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Open chat in a new tab"
                            title="Open in a new tab"
                            onClick={() =>
                              window.open(
                                `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/chat/${project.id}`,
                                "_blank",
                                "noopener,noreferrer",
                              )
                            }
                            className="h-6 w-6 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-foreground"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        ) : null
                      }
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </div>
        </div>

        {subMenuMode === "slide" && (
          <div
            className={`absolute inset-0 w-full h-full bg-sidebar transition-transform duration-300 ease-in-out flex flex-col ${
              activeMenu === "settings" ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="px-2 pt-3 pb-2 border-b border-sidebar-border mb-2 bg-sidebar">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setActiveMenu("main");
                  openTab("Overview");
                }}
                className="flex items-center gap-2 text-sidebar-foreground hover:text-foreground transition-colors text-sm font-medium w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:hidden px-2 py-1 rounded-md hover:bg-sidebar-accent"
              >
                <ChevronLeft className="w-4 h-4" />
                Settings
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setActiveMenu("main");
                  openTab("Overview");
                }}
                className="hidden group-data-[collapsible=icon]:flex items-center justify-center w-full text-sidebar-foreground hover:text-foreground rounded-md hover:bg-sidebar-accent p-1"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-1 py-1 overflow-x-hidden bg-sidebar [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {settingsNav.map((item) => (
                      <SidebarOption
                        key={item.title}
                        title={item.title}
                        isActive={activeTab === item.title}
                        onClick={() => openTab(item.title)}
                      />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </div>
          </div>
        )}
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-sidebar-border mt-auto z-10 bg-sidebar">
        <Button
          type="button"
          variant="ghost"
          onClick={toggleSidebar}
          className="flex items-center gap-3 p-2 w-full rounded-lg hover:bg-sidebar-accent transition-all text-sidebar-foreground hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center"
        >
          <PanelLeft className="w-5 h-5 shrink-0" />
        </Button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
