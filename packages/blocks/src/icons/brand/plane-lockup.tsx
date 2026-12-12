/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import * as React from "react";

export type PlaneLockupProps = React.ComponentPropsWithoutRef<"svg">;

export function PlaneLockup({ width = "253", height = "53", className, color = "currentColor" }: PlaneLockupProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 253 53"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M6 8L23.5 44L42.5 15L61.5 44L79 8"
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 27H71" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      <text
        x="96"
        y="40"
        fill={color}
        fontFamily="inherit"
        fontSize="38"
        fontWeight="600"
        textLength="154"
        lengthAdjust="spacingAndGlyphs"
      >
        {/* i18n-ignore: product name */}
        Workloom
      </text>
    </svg>
  );
}
