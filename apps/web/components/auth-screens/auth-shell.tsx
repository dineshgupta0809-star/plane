/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import { CheckDoneFilled } from "@makeplane/propel/icons";
import { PlaneLockup } from "@plane/blocks/icons";

const HIGHLIGHTS = [
  // i18n-ignore: Workloom marketing copy
  "Plan projects, sprints and releases in one place",
  // i18n-ignore: Workloom marketing copy
  "Switch between list, board, calendar and timeline",
  // i18n-ignore: Workloom marketing copy
  "Keep your team, docs and updates together",
];

/**
 * Workloom split-screen layout for every auth screen: a brand panel on the
 * left (hidden on small screens) and the form column on the right.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 flex h-screen w-screen overflow-hidden bg-surface-1">
      <aside className="relative hidden w-[44%] max-w-[640px] flex-col justify-between overflow-hidden bg-[oklch(0.175_0.014_255)] p-12 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_80%_at_0%_0%,oklch(0.55_0.11_184/0.55),transparent_60%),radial-gradient(90%_70%_at_100%_100%,oklch(0.6_0.12_230/0.35),transparent_60%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.07]"
        />
        <PlaneLockup height={28} width={134} className="relative text-white" />
        <div className="relative flex max-w-md flex-col gap-8">
          <h2 className="text-[2.25rem] leading-[1.15] font-semibold tracking-tight">
            {/* i18n-ignore: Workloom marketing copy */}
            Where your team&apos;s work comes together.
          </h2>
          <ul className="flex flex-col gap-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[15px] text-white/85">
                <CheckDoneFilled className="mt-0.5 size-5 shrink-0 text-[oklch(0.85_0.09_184)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-13 text-white/60">{/* i18n-ignore: Workloom product name */}© Workloom</p>
      </aside>
      <main className="flex h-full flex-1 flex-col items-center overflow-y-auto px-6 pt-6 pb-10 sm:px-10">
        {children}
      </main>
    </div>
  );
}
