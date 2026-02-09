import { useState } from "react";
import { ProjectPlan, ProjectPlanWorkstream } from "../data/chat-types";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import {
  BarChart3,
  FileText,
  Megaphone,
  CheckCircle2,
  ClipboardList,
  Rocket,
  Puzzle,
  Target,
} from "lucide-react";

interface Props {
  plan: ProjectPlan;
}

export function ProjectPlanPreview({ plan }: Props) {
  if (!plan.workstreams?.length) {
    return null;
  }

  return (
    <div className="mt-3 w-full rounded-xl border bg-muted/40 p-4 text-sm">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Project Workstreams
      </div>
      <div className="flex flex-col gap-2">
        {plan.workstreams.map((workstream, index) => (
          <WorkstreamRow
            key={index}
            workstream={workstream}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}

function WorkstreamRow({
  workstream,
  index,
}: {
  workstream: ProjectPlanWorkstream;
  index: number;
}) {
  const [isOpen, setIsOpen] = useState(index === 0);

  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <button
        type="button"
        className={cn(
          "flex w-full items-center justify-between gap-3 px-4 py-3 text-left",
          "hover:bg-muted/60"
        )}
        onClick={() => setIsOpen((o) => !o)}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {String.fromCharCode(65 + index)}
          </div>
          <div className="flex flex-col">
            <div className="text-sm font-semibold">
              {workstream.title || `Workstream ${index + 1}`}
            </div>
            <div className="text-xs text-muted-foreground line-clamp-2">
              {workstream.description}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{isOpen ? "Hide details" : "Show details"}</span>
          <span className="text-lg leading-none">
            {isOpen ? "▴" : "▾"}
          </span>
        </div>
      </button>
      {isOpen && (
        <div className="border-t px-4 py-3 text-xs text-muted-foreground">
          <div className="mb-2 font-semibold uppercase tracking-wide">
            Deliverables
          </div>
          <div className="flex flex-col gap-1">
            {workstream.deliverables?.map((deliverable, idx) => {
              const Icon = pickDeliverableIcon(deliverable.title, idx);

              return (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-lg bg-muted/70 px-3 py-2 text-[11px]"
                >
                  <div className="mt-[1px]">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col">
                    <div className="font-semibold text-foreground">
                      {deliverable.title}
                    </div>
                    <div className="mt-1 text-muted-foreground">
                      {deliverable.description}
                    </div>
                  </div>
                </div>
              );
            })}
            {!workstream.deliverables?.length && (
              <div className="rounded-lg bg-muted/60 px-3 py-2 text-[11px] text-muted-foreground">
                No deliverables listed.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function pickDeliverableIcon(title: string | undefined, index: number) {
  const t = (title ?? "").toLowerCase();

  // Keyword-based matching (more "contextual" than fixed per-index)
  if (t.includes("charter") || t.includes("document") || t.includes("brief")) return FileText;
  if (t.includes("metric") || t.includes("kpi") || t.includes("measurement") || t.includes("plan"))
    return BarChart3;
  if (t.includes("leadership") || t.includes("alignment") || t.includes("sponsor"))
    return Megaphone;

  // Reasonable fallbacks
  const rotation = [ClipboardList, CheckCircle2, Puzzle, Rocket, Target];
  return rotation[index % rotation.length];
}


