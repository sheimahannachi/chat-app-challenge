import React from "react";
import { cn } from "../lib/utils";
import Spinner from "./ui/spinner";
import { BotIcon, UserIcon } from "lucide-react";
import { ChatMessage, MessageSegment } from "../data/chat-types";
import { ProjectPlanPreview } from "./project-plan-preview";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type Message = ChatMessage;

export function MessageContainer({
  role,
  children,
}: React.PropsWithChildren<{ role: Message["role"] }>) {
    return (
        <div className={cn("flex flex-col gap-2", role === "user" ? "items-end" : "items-start")}>
            <div
                className={
                    "flex flex-row items-center gap-1 rounded-full bg-accent py-1.5 pe-3 ps-1.5 text-xs font-semibold"
                }
            >
                {role === "assistant" && <BotIcon className={"me-1 inline-block h-4 w-4"} />}
                {role === "user" && <UserIcon className={"me-1 inline-block h-4 w-4"} />}
                {role === "user" ? "You" : "Assistant"}
            </div>
            <div
                className={cn(
                    role === "user"
                        ? "pe-2 ps-16"
                        : "flex w-full flex-col items-start pe-16 ps-2"
                )}
            >
                {children}
            </div>
        </div>
    );
}

export function AssistantLoadingIndicator() {
    return (
        <MessageContainer role={"assistant"}>
            <div
                className={
                    "flex flex-row items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-muted-foreground"
                }
            >
                <Spinner />
                Working on it...
            </div>
        </MessageContainer>
    );
}

export function MessageBody({ message }: { message: Message }) {
    if (!message.segments || message.role === "user") {
        return (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {message.content}
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-3">
            {message.segments.map((segment, index) => (
                <SegmentView key={index} segment={segment} />
            ))}
        </div>
    );
}

function SegmentView({ segment }: { segment: MessageSegment }) {
    if (segment.type === "text") {
        return (
            <MarkdownText text={segment.text} />
        );
    }

    if (segment.type === "plan") {
        return <ProjectPlanPreview plan={segment.plan} />;
    }

    return null;
}

function MarkdownText({ text }: { text: string }) {
  type ChildrenProps = { children?: React.ReactNode };

  return (
    <div className="text-sm leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        // No raw HTML rendering (default), safer for LLM output.
        components={{
          h1: ({ children }: ChildrenProps) => (
            <h1 className="mb-2 mt-3 text-lg font-semibold">{children}</h1>
          ),
          h2: ({ children }: ChildrenProps) => (
            <h2 className="mb-2 mt-3 text-base font-semibold">{children}</h2>
          ),
          h3: ({ children }: ChildrenProps) => (
            <h3 className="mb-1 mt-3 text-sm font-semibold">{children}</h3>
          ),
          p: ({ children }: ChildrenProps) => (
            <p className="whitespace-pre-wrap">{children}</p>
          ),
          strong: ({ children }: ChildrenProps) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          ul: ({ children }: ChildrenProps) => (
            <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
          ),
          ol: ({ children }: ChildrenProps) => (
            <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
          ),
          li: ({ children }: ChildrenProps) => (
            <li className="whitespace-pre-wrap">{children}</li>
          ),
          code: ({ children }: ChildrenProps) => (
            <code className="rounded bg-muted px-1 py-0.5 text-[12px]">
              {children}
            </code>
          ),
          pre: ({ children }: ChildrenProps) => (
            <pre className="my-2 overflow-x-auto rounded-md bg-muted p-3 text-[12px]">
              {children}
            </pre>
          ),
          blockquote: ({ children }: ChildrenProps) => (
            <blockquote className="my-2 border-l-2 pl-3 text-muted-foreground">
              {children}
            </blockquote>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

