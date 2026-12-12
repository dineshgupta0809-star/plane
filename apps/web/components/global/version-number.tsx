/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// assets
import { useTranslation } from "@plane/i18n";
import packageJson from "package.json";

export function PlaneVersionNumber() {
  const { t } = useTranslation();
  return (
    <span className="flex flex-col gap-0.5">
      <span>
        {/* i18n-ignore: product name */}
        Workloom · {t("version")} v{packageJson.version}
      </span>
      <span className="text-placeholder">
        {/* i18n-ignore: open-source attribution */}
        Built on Plane (open source, AGPL-3.0)
      </span>
    </span>
  );
}
