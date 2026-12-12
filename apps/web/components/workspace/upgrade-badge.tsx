/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

type TUpgradeBadge = {
  className?: string;
  size?: "sm" | "md";
};

// Workloom: Plane "Pro" upsell badges are hidden. Props kept so callers compile unchanged.
export function UpgradeBadge(_props: TUpgradeBadge) {
  return null;
}
