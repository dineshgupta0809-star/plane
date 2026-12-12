/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import { observer } from "mobx-react";
import { HelpOutline, PagesOutline, UserAltOutline } from "@makeplane/propel/icons";
import { SUPPORT_EMAIL, WORKLOOM_DOCS_URL, WORKLOOM_SOURCE_URL } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
// ui
import { Icon } from "@makeplane/propel/components/icon";
import { Menu, MenuContent, MenuFooter, MenuItem, MenuSeparator, MenuTrigger } from "@makeplane/propel/components/menu";
import { Tooltip } from "@makeplane/propel/components/tooltip";
import { IconButton } from "@makeplane/propel/elements/icon-button";
// components
import { PlaneVersionNumber } from "@/components/global/version-number";
// hooks
import { usePowerK } from "@/hooks/store/use-power-k";

export const HelpMenuRoot = observer(function HelpMenuRoot() {
  // store hooks
  const { t } = useTranslation();
  const { toggleShortcutsListModal } = usePowerK();
  // states

  return (
    <>
      <Menu>
        <Tooltip label={t("power_k.group_titles.help")} side="bottom">
          <MenuTrigger
            render={
              <IconButton
                variant="ghost"
                size="md"
                aria-label={t("power_k.group_titles.help")}
                render={<button type="button" className="data-popup-open:bg-layer-transparent-active" />}
              >
                <HelpOutline className="size-4.5" />
              </IconButton>
            }
          />
        </Tooltip>
        <MenuContent
          side="bottom"
          align="end"
          footer={
            <MenuFooter>
              <PlaneVersionNumber />
            </MenuFooter>
          }
        >
          {WORKLOOM_DOCS_URL && (
            <MenuItem
              icon={<Icon icon={PagesOutline} tint="secondary" />}
              label={t("documentation")}
              onClick={() => window.open(WORKLOOM_DOCS_URL, "_blank", "noopener,noreferrer")}
            />
          )}
          {SUPPORT_EMAIL && (
            <MenuItem
              icon={<Icon icon={UserAltOutline} tint="secondary" />}
              label={t("contact_sales")}
              onClick={() => window.open(`mailto:${SUPPORT_EMAIL}`, "_blank", "noopener,noreferrer")}
            />
          )}
          {(WORKLOOM_DOCS_URL || SUPPORT_EMAIL) && <MenuSeparator />}
          <MenuItem label={t("keyboard_shortcuts")} onClick={() => toggleShortcutsListModal(true)} />
          <MenuItem
            // i18n-ignore: AGPL source-code link label
            label="Source code"
            onClick={() => window.open(WORKLOOM_SOURCE_URL, "_blank", "noopener,noreferrer")}
          />
        </MenuContent>
      </Menu>
    </>
  );
});
