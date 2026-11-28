"use client";

import { Check, Copy, Settings2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ProjectLinkCard({
  project,
  onCopyLink,
  copiedLink,
  onShare,
  onOpenSettings,
  showProgress = false,
}) {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  if (!project) {
    return null;
  }

  const donationLink = `${origin}/pay/donation?project_uid=${project.project_uid}`;
  const isCopied = copiedLink === project.project_uid;
  const goal = Number(project.goal || 0);
  const current = Number(project.current_amount || 0);
  const progress = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  const remaining = Math.max(goal - current, 0);
  const symbol = project.currency_symbol || "GRAM";

  return (
    <Card size="sm" className="mb-2">
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input value={donationLink} readOnly className="h-8 min-w-0 flex-1" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopyLink(project.project_uid)}
          >
            {isCopied ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
            {isCopied ? "Copied" : "Copy"}
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => onShare?.(project.project_uid)}
                aria-label="Share donation link"
              >
                <Share2 className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Share donation link</TooltipContent>
          </Tooltip>
          {onOpenSettings && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenSettings(project)}
            >
              <Settings2 className="size-4" />
              Settings
            </Button>
          )}
        </div>

        {showProgress && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">
                {current} / {goal} {symbol}
              </span>
              <span className="font-medium text-foreground tabular-nums">
                {progress.toFixed(1)}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted">
              <div
                className="h-1.5 rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Goal {goal} {symbol}
              </span>
              <span>
                Remaining {remaining} {symbol}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
