import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import { Chat, ChatSummary } from "../chat-types";

export const CHAT_LIST_QUERY_KEY = ["chats"];

export function useChatListQuery() {
  return useQuery({
    queryKey: CHAT_LIST_QUERY_KEY,
    queryFn: async () => {
      const response = await apiClient.get("/chat");
      if (response.status !== 200) {
        throw new Error("Failed to fetch chats");
      }
      return response.data as ChatSummary[];
    },
  });
}

export function useChatQuery(chatId: string | null) {
  return useQuery({
    queryKey: ["chat", chatId],
    enabled: !!chatId,
    queryFn: async () => {
      const response = await apiClient.get(`/chat/${chatId}`);
      if (response.status !== 200) {
        throw new Error("Failed to fetch chat");
      }
      return response.data as Chat;
    },
  });
}

export function useCreateChatMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name?: string; model?: string | null }) => {
      const response = await apiClient.post("/chat", body);
      if (response.status !== 201 && response.status !== 200) {
        throw new Error("Failed to create chat");
      }
      return response.data as Chat;
    },
    onSuccess: async (chat) => {
      await queryClient.invalidateQueries({ queryKey: CHAT_LIST_QUERY_KEY });
      queryClient.setQueryData(["chat", chat.id], chat);
    },
  });
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { chatId: string; content: string; model?: string | null }) => {
      const response = await apiClient.post(`/chat/${params.chatId}/messages`, {
        content: params.content,
        model: params.model,
      });
      if (response.status !== 200) {
        throw new Error("Failed to send message");
      }
      return response.data as Chat;
    },
    onSuccess: async (chat) => {
      queryClient.setQueryData(["chat", chat.id], chat);
      await queryClient.invalidateQueries({ queryKey: CHAT_LIST_QUERY_KEY });
    },
  });
}


