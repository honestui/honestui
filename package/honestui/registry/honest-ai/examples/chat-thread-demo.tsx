"use client"

import * as React from "react"
import { Orbit } from "honestui/icons"

import { ChatMessage, ChatThread, type ChatAttachment } from "@/registry/honest-ai/ai/chat-thread"
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"
import { StreamingText, type StreamingTextFeedback } from "@/registry/honest-ai/ai/streaming-text"

type Message = { id: number; role: "user" | "assistant"; text: string; attachments?: ChatAttachment[] }

// Sample conversation.
const sampleMessages: Message[] = [
  { id: 1, role: "user", text: "Why are export totals off by a cent?" },
  {
    id: 2,
    role: "assistant",
    text: "Rounding each of the 412 rows in March added one cent to the export.\n\nTo match the ledger, add the original amounts and round once at the end.",
  },
]

/** No model replies here. A sent prompt is added to the thread as a user message. */
export default function ChatThreadDemo() {
  const [messages, setMessages] = React.useState(sampleMessages)
  const [feedback, setFeedback] = React.useState<StreamingTextFeedback>(null)

  return (
    <div className="h-[32rem] max-[375px]:h-[34rem] w-full max-w-xl min-w-0">
      <ChatThread
        label="Conversation with the billing agent"
        footer={
          <PromptBar
            placeholder="Write a message…"
            allowAttachments
            onSubmit={({ text, attachments }) =>
              setMessages((current) => [...current, {
                id: current.length + 1,
                role: "user",
                text,
                attachments: attachments.map(({ name }) => ({ name })),
              }])
            }
          />
        }
      >
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            author={message.role === "user" ? "You" : "Billing agent"}
            attachments={message.attachments}
            avatar={
              <span className="flex size-full items-center justify-center bg-[var(--hui-color-foreground-base-primary)] text-[var(--hui-color-background-base-primary)]">
                <Orbit />
              </span>
            }
          >
            {message.role === "assistant" ? (
              <StreamingText
                status="complete"
                copyText={message.text}
                feedback={feedback}
                onFeedbackChange={setFeedback}
                announce={false}
              >
                {message.text.split("\n\n").map((part) => <p key={part}>{part}</p>)}
              </StreamingText>
            ) : message.text ? <div className="whitespace-pre-line">{message.text}</div> : null}
          </ChatMessage>
        ))}
      </ChatThread>
    </div>
  )
}
