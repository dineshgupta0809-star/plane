/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/*
 * Workloom single-sidebar chrome.
 *
 * Workloom drops Plane's top navigation bar. Everything that lived there now
 * sits in the sidebar: the workspace switcher and search at the top, and the
 * profile, inbox, help and customise controls in a footer.
 */

import { observer } from "mobx-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import useSWR from "swr";
import { useTranslation } from "@plane/i18n";
import { InboxOutline, PreferencesOutline, SearchOutline } from "@makeplane/propel/icons";
import { Icon } from "@makeplane/propel/components/icon";
import { IconButton } from "@makeplane/propel/components/icon-button";
import { IconButton as IconButtonElement } from "@makeplane/propel/elements/icon-button";
import { Tooltip } from "@makeplane/propel/components/tooltip";
import { cn } from "@plane/utils";
// components
import { HelpMenuRoot } from "@/components/workspace/sidebar/help-section/root";
import { UserMenuRoot } from "@/components/workspace/sidebar/user-menu-root";
import { WorkspaceMenuRoot } from "@/components/workspace/sidebar/workspace-menu-root";
// hooks
import { useWorkspaceNotifications } from "@/hooks/store/notifications";
import { usePowerK } from "@/hooks/store/use-power-k";
import { AppSidebarToggleButton } from "./sidebar-toggle-button";

/** Workspace switcher row + search button. */
export const WorkloomSidebarHeader = observer(function WorkloomSidebarHeader() {
  const { t } = useTranslation();
  const { togglePowerKModal } = usePowerK();

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-1">
        <div className="flex min-w-0 flex-1">
          <WorkspaceMenuRoot variant="top-navigation" />
        </div>
        <AppSidebarToggleButton />
      </div>
      <button
        type="button"
        onClick={() => togglePowerKModal(true)}
        className="flex h-8 w-full items-center gap-2 rounded-lg border border-subtle bg-surface-1 px-2.5 text-left text-body-xs-regular text-placeholder shadow-raised-100 transition-colors outline-none hover:border-subtle-1 hover:text-tertiary focus-visible:ring-2 focus-visible:ring-accent-strong"
      >
        <SearchOutline className="size-3.5 shrink-0" />
        <span className="flex-1 truncate">{t("power_k.search_menu.search_commands")}</span>
        <kbd className="rounded-md border border-subtle-1 px-1.5 font-body text-caption-sm-medium text-placeholder">
          {/* i18n-ignore: keyboard shortcut label */}
          Ctrl K
        </kbd>
      </button>
    </div>
  );
});

/** Inbox button with the unread dot, moved here from the old top bar. */
const SidebarInboxButton = observer(function SidebarInboxButton() {
  const { t } = useTranslation();
  const { workspaceSlug } = useParams();
  const pathname = usePathname();
  const { unreadNotificationsCount, getUnreadNotificationsCount } = useWorkspaceNotifications();

  useSWR(
    workspaceSlug ? "WORKSPACE_UNREAD_NOTIFICATION_COUNT" : null,
    workspaceSlug ? () => getUnreadNotificationsCount(workspaceSlug.toString()) : null
  );

  const isMentionsEnabled = unreadNotificationsCount.mention_unread_notifications_count > 0;
  const totalNotifications = isMentionsEnabled
    ? unreadNotificationsCount.mention_unread_notifications_count
    : unreadNotificationsCount.total_unread_notifications_count;
  const isActive = pathname?.includes("/notifications/");

  return (
    <Tooltip label={t("sidebar.inbox")} side="top">
      <IconButtonElement
        variant="ghost"
        size="md"
        aria-label={t("sidebar.inbox")}
        aria-current={isActive ? "page" : undefined}
        render={
          <Link
            href={`/${workspaceSlug?.toString()}/notifications/`}
            className={cn({ "bg-layer-transparent-selected !text-icon-primary": isActive })}
          />
        }
      >
        <span className="relative flex">
          <InboxOutline className="size-4.5" />
          {totalNotifications > 0 && <span className="absolute top-0 right-0 size-2 rounded-full bg-danger-primary" />}
        </span>
      </IconButtonElement>
    </Tooltip>
  );
});

/** Profile on the left; inbox, help and customise on the right. */
export function WorkloomSidebarFooter({ onCustomize }: { onCustomize?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-t border-subtle px-3">
      <UserMenuRoot />
      <div className="flex items-center gap-0.5">
        <SidebarInboxButton />
        <HelpMenuRoot />
        {onCustomize && (
          <Tooltip label={t("customize_navigation")} side="top">
            <IconButton
              size="md"
              variant="ghost"
              icon={<Icon icon={PreferencesOutline} />}
              aria-label={t("customize_navigation")}
              onClick={onCustomize}
            />
          </Tooltip>
        )}
      </div>
    </div>
  );
}
