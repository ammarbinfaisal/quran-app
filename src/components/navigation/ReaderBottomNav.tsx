"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Home, Settings } from "lucide-react";
import { ModeToggle } from "@/components/navigation/ModeToggle";
import { OfflineIndicator } from "@/components/offline/OfflineIndicator";
import { RecitationButton } from "@/components/recitation/RecitationButton";
import { cn } from "@/lib/utils";

type LabelSize = "sm" | "md";

export interface ReaderBottomNavLabel {
  icon?: ReactNode;
  text: ReactNode;
  ariaLabel?: string;
  onClick: () => void;
  size?: LabelSize;
}

export function ReaderBottomNav({
  visible = true,
  homeHref = "/",
  onHomeClick,
  centerLabel,
  centerExtra,
  centerClassName,
  showModeToggle = true,
  showOfflineIndicator = true,
  showRecitation = true,
  showSettings = true,
  onSettingsClick,
}: {
  visible?: boolean;
  homeHref?: string;
  onHomeClick?: () => void;
  centerLabel?: ReaderBottomNavLabel;
  centerExtra?: ReactNode;
  centerClassName?: string;
  showModeToggle?: boolean;
  showOfflineIndicator?: boolean;
  showRecitation?: boolean;
  showSettings?: boolean;
  onSettingsClick?: () => void;
}) {
  const labelSize = centerLabel?.size ?? "md";

  return (
    <nav
      className="reader-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-muted)]/15 bg-[var(--color-bg)]/95 backdrop-blur-sm transition-transform duration-300 ease-in-out"
      style={{
        transform: visible ? "translateY(0)" : "translateY(100%)",
        paddingBottom: "max(var(--reader-nav-pad-bottom), env(safe-area-inset-bottom))",
      }}
    >
      <div className="reader-bottom-nav-inner mx-auto flex w-full max-w-3xl flex-nowrap items-center justify-between gap-x-1 px-2 py-1 max-[520px]:gap-x-0.5 max-[520px]:px-1 max-[520px]:py-0.5 lg:max-w-5xl">
        <div
          className="reader-bottom-nav-side reader-bottom-nav-side-start flex shrink-0 items-center"
          data-nav-row="actions"
        >
          <Link
            href={homeHref}
            className="flex h-[var(--reader-nav-button-size)] w-[var(--reader-nav-button-size)] items-center justify-center rounded-lg text-[var(--color-muted)] active:scale-95 active:opacity-80"
            aria-label="Home"
            onClick={() => onHomeClick?.()}
          >
            <Home className="h-5 w-5" />
          </Link>
        </div>

        <div
          className={cn(
            "reader-bottom-nav-center flex min-w-0 flex-1 items-center justify-center",
            centerClassName ?? "gap-3 max-[520px]:gap-1.5",
          )}
          data-nav-row="center"
        >
          {centerLabel && (
            <button
              type="button"
              onClick={centerLabel.onClick}
              className={cn(
                "flex min-w-8 max-w-[var(--reader-nav-label-max)] shrink items-center overflow-hidden rounded-lg text-[var(--color-text)] active:scale-[0.97] active:opacity-80",
                labelSize === "sm"
                  ? "h-[var(--reader-nav-control-height)] gap-1 px-1.5 text-[11px]"
                  : "h-[var(--reader-nav-control-height)] gap-1.5 px-2.5 text-sm",
              )}
              aria-label={centerLabel.ariaLabel}
            >
              {centerLabel.icon && <span className="flex shrink-0">{centerLabel.icon}</span>}
              <span className="min-w-0 truncate font-medium tabular-nums whitespace-nowrap">
                {centerLabel.text}
              </span>
            </button>
          )}

          {centerExtra}
          {showModeToggle && <ModeToggle />}
        </div>

        <div
          className="reader-bottom-nav-side reader-bottom-nav-side-end flex shrink-0 items-center"
          data-nav-row="actions"
        >
          {showOfflineIndicator && <OfflineIndicator />}

          {/* On ~320px phones there is no room for everything at 44px;
              verse playback stays available from the verse tap menu. */}
          {showRecitation && (
            <div className="contents max-[350px]:hidden">
              <RecitationButton />
            </div>
          )}


          {showSettings && onSettingsClick && (
            <button
              type="button"
              onClick={onSettingsClick}
              className="flex h-[var(--reader-nav-button-size)] w-[var(--reader-nav-button-size)] items-center justify-center rounded-lg text-[var(--color-muted)] active:scale-95 active:opacity-80"
              aria-label="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
