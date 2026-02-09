import { ChatSidebar } from "../components/chat-sidebar";
import { useEffect, useMemo, useState } from "react";
import { ChatInputBox } from "../components/chat-input-box";
import { AssistantLoadingIndicator, MessageBody, MessageContainer } from "../components/message";
import { useChatListQuery, useChatQuery, useCreateChatMutation, useSendMessageMutation } from "../data/queries/chat";
import { Chat } from "../data/chat-types";
import { DEFAULT_MODEL_ID, MODEL_OPTIONS } from "../data/models";
import { Button } from "../components/ui/button";

const SELECTED_CHAT_STORAGE_KEY = "tekkr-selected-chat-id";
const SELECTED_MODEL_STORAGE_KEY = "tekkr-selected-model-id";

export function HomePage() {
    const [selectedChatId, setSelectedChatId] = useState<string | null>(() => {
        if (typeof window === "undefined") return null;
        const stored = window.localStorage.getItem(SELECTED_CHAT_STORAGE_KEY);
        return stored || null;
    });

    const [selectedModelId, setSelectedModelId] = useState<string>(() => {
        if (typeof window === "undefined") return DEFAULT_MODEL_ID;
        return window.localStorage.getItem(SELECTED_MODEL_STORAGE_KEY) || DEFAULT_MODEL_ID;
    });

    const chatListQuery = useChatListQuery();
    const chatQuery = useChatQuery(selectedChatId);
    const createChatMutation = useCreateChatMutation();
    const sendMessageMutation = useSendMessageMutation();

    const chats = chatListQuery.data ?? [];

    useEffect(() => {
        if (!chatListQuery.isSuccess) return;
        // If there are no chats on the server (e.g. backend restarted), clear any stale selection.
        if (chats.length === 0) {
            if (selectedChatId !== null) {
                setSelectedChatId(null);
            }
            return;
        }

        // If current selection is valid, keep it.
        if (selectedChatId && chats.some((c) => c.id === selectedChatId)) {
            return;
        }

        // Otherwise default to the first chat.
        setSelectedChatId(chats[0].id);
    }, [chatListQuery.isSuccess, chats, selectedChatId]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (selectedChatId) {
            window.localStorage.setItem(SELECTED_CHAT_STORAGE_KEY, selectedChatId);
        }
    }, [selectedChatId]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (selectedModelId) {
            window.localStorage.setItem(SELECTED_MODEL_STORAGE_KEY, selectedModelId);
        }
    }, [selectedModelId]);

    const handleCreateChat = () => {
        createChatMutation.mutate(
            { model: selectedModelId },
            {
                onSuccess: (chat: Chat) => {
                    setSelectedChatId(chat.id);
                },
            }
        );
    };

    const handleSend = (message: string) => {
        if (!selectedChatId) {
            // Automatically create a chat on first send
            createChatMutation.mutate(
                { model: selectedModelId },
                {
                    onSuccess: (chat: Chat) => {
                        setSelectedChatId(chat.id);
                        sendMessageMutation.mutate({
                            chatId: chat.id,
                            content: message,
                            model: selectedModelId,
                        });
                    },
                }
            );
            return;
        }

        sendMessageMutation.mutate({
            chatId: selectedChatId,
            content: message,
            model: selectedModelId,
        });
    };

    const isSending = sendMessageMutation.isPending;

    const selectedChatName = useMemo(() => {
        const current = chats.find((c) => c.id === selectedChatId);
        return current?.name ?? "New Chat";
    }, [chats, selectedChatId]);

    const messages = chatQuery.data?.messages ?? [];

    return (
        <div className={"flex flex-col items-center"}>
            <ChatSidebar
                chats={chats}
                selectedChatId={selectedChatId}
                onSelectChat={setSelectedChatId}
                onCreateChat={handleCreateChat}
            />
            <div className={"flex flex-col pt-8 max-w-4xl ms-64 w-full gap-4"}>
                <div className="flex flex-row items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">{selectedChatName}</h2>
                        <p className="text-xs text-muted-foreground">
                            Ask anything – mention a "project plan" to see an inline preview.
                        </p>
                    </div>
                </div>

                <div className={"flex min-h-[320px] flex-col gap-4"}>
                    {chatQuery.isError && chats.length > 0 && (
                        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                            Failed to load chat. Please select another chat or create a new one.
                        </div>
                    )}

                    {messages.map((message) => (
                        <MessageContainer role={message.role} key={message.id}>
                            <MessageBody message={message} />
                        </MessageContainer>
                    ))}

                    {isSending && <AssistantLoadingIndicator />}
                </div>

                <div className="pt-2">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-muted-foreground">
                            Model for this chat
                        </div>
                        <ModelSelector
                            selectedModelId={selectedModelId}
                            onChange={setSelectedModelId}
                            disabled={isSending || createChatMutation.isPending}
                        />
                    </div>
                    <ChatInputBox onSend={handleSend} />
                    {sendMessageMutation.isError && (
                        <div className="mt-2 text-xs text-destructive">
                            {(sendMessageMutation.error as Error)?.message ||
                                "Something went wrong while sending the message."}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function ModelSelector({
    selectedModelId,
    onChange,
    disabled,
}: {
    selectedModelId: string;
    onChange: (modelId: string) => void;
    disabled?: boolean;
}) {
    return (
        <div className="flex flex-col items-end gap-1">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                AI Model
            </div>
            <div className="flex flex-row gap-1">
                {MODEL_OPTIONS.map((model) => (
                    <Button
                        key={model.id}
                        variant={selectedModelId === model.id ? "secondary" : "outline"}
                        size="sm"
                        disabled={disabled}
                        className="h-7 rounded-full px-3 text-xs"
                        onClick={() => onChange(model.id)}
                    >
                        {model.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
