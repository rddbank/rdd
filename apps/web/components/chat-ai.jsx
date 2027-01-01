"use client";

import { Bot, SendHorizonal, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "@/src/hooks/useTranslations";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const ENVIRONMENTS = [
  { value: "all", labelKey: "admin.chat.envAll" },
  { value: "testnet", labelKey: "admin.chat.envTestnet" },
  { value: "mainnet", labelKey: "admin.chat.envMainnet" },
];

export function ChatAI() {
  const { t } = useTranslations();
  const [environment, setEnvironment] = useState("all");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const lastMessageCount = useRef(-1);

  useEffect(() => {
    if (messages.length !== lastMessageCount.current) {
      lastMessageCount.current = messages.length;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;

    const nextMessages = [
      ...messages,
      { id: crypto.randomUUID(), role: "user", content: text },
    ];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const res = await fetch(`${API}/api/admin/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
          ...(environment !== "all"
            ? { testnet: environment === "testnet" }
            : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: `⚠ ${data?.reason || data?.error || `HTTP ${res.status}`}`,
            error: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply || "",
          toolCalls: (data.tool_calls || []).map((call) => ({
            ...call,
            id: crypto.randomUUID(),
          })),
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `⚠ ${String(e)}`,
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="size-4" />
              {t("admin.chat.title")}
            </CardTitle>
            <CardDescription>{t("admin.chat.description")}</CardDescription>
          </div>
          <Select value={environment} onValueChange={setEnvironment}>
            <SelectTrigger className="h-8 w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ENVIRONMENTS.map((env) => (
                <SelectItem key={env.value} value={env.value}>
                  {t(env.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
      </Card>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardContent className="flex min-h-0 flex-1 flex-col gap-3 p-4">
          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-3 pr-3">
              {messages.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {t("admin.chat.empty")}
                </p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : msg.error
                          ? "bg-destructive/10 text-destructive"
                          : "bg-muted"
                    }`}
                  >
                    {msg.content}
                    {msg.toolCalls?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {msg.toolCalls.map((call) => (
                          <Badge
                            key={call.id}
                            variant={
                              call.is_error ? "destructive" : "secondary"
                            }
                            className="gap-1 font-normal"
                          >
                            <Wrench className="size-3" />
                            {call.name}
                            {call.is_error ? " ✗" : ""}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                    {t("admin.chat.thinking")}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={t("admin.chat.inputPlaceholder")}
              className="min-h-10 flex-1 resize-none"
              rows={1}
              disabled={sending}
            />
            <Button
              onClick={handleSend}
              disabled={sending || !input.trim()}
              size="icon"
            >
              <SendHorizonal className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
