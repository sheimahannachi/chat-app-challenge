export type ChatRole = "user" | "assistant";

export interface ProjectPlanDeliverable {
  title: string;
  description: string;
}

export interface ProjectPlanWorkstream {
  title: string;
  description: string;
  deliverables: ProjectPlanDeliverable[];
}

export interface ProjectPlan {
  workstreams: ProjectPlanWorkstream[];
}

export type MessageSegment =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "plan";
      plan: ProjectPlan;
    };

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  segments?: MessageSegment[];
  createdAt: string;
}

export interface ChatSummary {
  id: string;
  name: string;
  model: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Chat extends ChatSummary {
  messages: ChatMessage[];
}


