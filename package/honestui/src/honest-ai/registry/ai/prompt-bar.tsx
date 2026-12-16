"use client"

import * as React from "react"
import {
  ArrowUp as ArrowUpIcon,
  ChevronDown as ChevronDownIcon,
  File as FileIcon,
  Paperclip as PaperclipIcon,
  Square as SquareIcon,
  X as CloseIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"
import {
  Menu,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../../components/ui/menu.js"

export type PromptBarItem = {
  id: string
  /** The text inserted after the trigger character, and matched against what is typed. */
  label: string
  description?: string
  icon?: React.ReactNode
}

export type PromptBarModel = {
  id: string
  label: string
  description?: string
  /** Shown before the label, such as the logo of the model's maker. Decorative: the label names the model. */
  icon?: React.ReactNode
}

export type PromptBarSubmission = {
  /** The prompt, trimmed. */
  text: string
  attachments: File[]
  /** The selected model's `id`, when `models` is passed. */
  model: string | undefined
}

export type PromptBarLabels = {
  prompt: string
  send: string
  stop: string
  attach: string
  attachments: string
  dropFiles?: string
  unsupportedFiles?: (names: string) => string
  removeAttachment: (name: string) => string
  model: string
  mentions: string
  commands: string
  noMatches: (query: string) => string
  suggestionCount: (count: number) => string
}

export const defaultPromptBarLabels: PromptBarLabels = {
  prompt: "Prompt",
  send: "Send",
  stop: "Stop",
  attach: "Attach files",
  attachments: "Attachments",
  dropFiles: "Drop files to attach",
  unsupportedFiles: (names) => `Unsupported file type: ${names}`,
  removeAttachment: (name) => `Remove ${name}`,
  model: "Model",
  mentions: "Sources",
  commands: "Commands",
  noMatches: (query) => `No matches for “${query}”.`,
  suggestionCount: (count) => (count === 1 ? "1 suggestion" : `${count} suggestions`),
}

const MAX_INPUT_HEIGHT = 160

const bodyText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

const smallText =
  "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"

type Suggestion = {
  kind: "mention" | "command"
  /** Where the trigger character sits in the text. */
  start: number
  query: string
}

/** Finds an `@word` or `/word` that ends at the caret and starts a word. */
function findSuggestion(text: string, caret: number): Suggestion | null {
  const match = /(^|\s)([@/])([\p{L}\p{N}\p{M}_-]*)$/u.exec(text.slice(0, caret))
  if (!match) return null

  return {
    kind: match[2] === "@" ? "mention" : "command",
    start: match.index + match[1].length,
    query: match[3].toLowerCase(),
  }
}

// The native picker offers these same MIME and extension filters.
function acceptsFile(file: File, accept?: string) {
  const types = accept?.toLowerCase().split(",").map((type) => type.trim()).filter(Boolean)
  if (!types?.length) return true
  const mime = file.type.toLowerCase()
  return types.some((type) => {
    if (type === "*/*") return true
    if (type.startsWith(".")) return file.name.toLowerCase().endsWith(type)
    return type.endsWith("/*") ? mime.startsWith(type.slice(0, -1)) : mime === type
  })
}

function useControllableState<T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined
) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = controlled !== undefined ? controlled : uncontrolled
  const setValue = (next: T) => {
    if (controlled === undefined) setUncontrolled(next)
    onChange?.(next)
  }

  return [value, setValue] as const
}

export type PromptBarProps = Omit<
  React.ComponentProps<"form">,
  "children" | "onSubmit" | "defaultValue"
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Receives the prompt when the person sends it. The bar then clears. */
  onSubmit: (submission: PromptBarSubmission) => void
  placeholder?: string
  /** Blocks typing and sending, for example while a reply is streaming. */
  disabled?: boolean
  /** Pass it only while a reply is in progress. Stop then takes the place of Send. */
  onStop?: () => void
  /** Offered after the person types `@`. */
  mentions?: PromptBarItem[]
  /** Offered after the person types `/`. */
  commands?: PromptBarItem[]
  /** Called when a suggestion is inserted, so you can track what the text refers to. */
  onItemSelect?: (item: PromptBarItem, kind: "mention" | "command") => void
  /** Passing models adds the model menu. */
  models?: PromptBarModel[]
  model?: string
  defaultModel?: string
  onModelChange?: (model: string) => void
  /** Adds the attach button and the list of chosen files. */
  allowAttachments?: boolean
  attachments?: File[]
  onAttachmentsChange?: (attachments: File[]) => void
  /** File extensions and MIME types for the picker, pasted files and drops, such as "image/*,.pdf". */
  accept?: string
  /** Extra controls placed before Send, such as a dictation button you wire up. */
  actions?: React.ReactNode
  labels?: Partial<PromptBarLabels>
}

/**
 * A prompt field with optional `@` and `/` suggestions, attachments, a model
 * menu, and a Stop button. It collects the prompt and hands it to `onSubmit`;
 * the request, the reply, and cancelling it are your application's.
 */
function PromptBar({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  placeholder,
  disabled = false,
  onStop,
  mentions,
  commands,
  onItemSelect,
  models,
  model: modelProp,
  defaultModel,
  onModelChange,
  allowAttachments = false,
  attachments: attachmentsProp,
  onAttachmentsChange,
  accept,
  actions,
  labels: labelsProp,
  className,
  ...props
}: PromptBarProps) {
  const labels = React.useMemo(
    () => ({ ...defaultPromptBarLabels, ...labelsProp }),
    [labelsProp]
  )
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)
  const [model, setModel] = useControllableState(
    modelProp,
    defaultModel ?? models?.[0]?.id ?? "",
    onModelChange
  )
  const [attachments, setAttachments] = useControllableState<File[]>(
    attachmentsProp,
    [],
    onAttachmentsChange
  )

  const [dragging, setDragging] = React.useState(false)
  const [fileError, setFileError] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const [caret, setCaret] = React.useState(value.length)
  const [activeIndex, setActiveIndex] = React.useState(0)
  // Escape closes the suggestions until the text changes again.
  const [dismissedAt, setDismissedAt] = React.useState<string | null>(null)

  const inputRef = React.useRef<HTMLTextAreaElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const sendButtonRef = React.useRef<HTMLButtonElement>(null)
  const shouldRefocusInput = React.useRef(false)
  const pendingCaret = React.useRef<number | null>(null)
  const listId = React.useId()

  const hasSuggestions = Boolean(mentions?.length || commands?.length)
  const suggestion = dismissedAt === value ? null : findSuggestion(value, caret)
  const source = suggestion?.kind === "mention" ? mentions : commands
  const matches = React.useMemo(() => {
    if (!suggestion || !source?.length) return []
    return source.filter((item) => {
      const label = item.label.toLowerCase()
      return suggestion.kind === "mention"
        ? label.includes(suggestion.query)
        : label.startsWith(suggestion.query)
    })
  }, [suggestion, source])
  const isMenuOpen = focused && !disabled && Boolean(suggestion && source?.length)
  const activeItem = matches[Math.min(activeIndex, matches.length - 1)]
  const menuRef = React.useRef<HTMLDivElement>(null)
  const pickWithKeys = React.useRef(false)

  // Keep the list in the form for focus and theme inheritance, but paint it
  // above clipping ancestors such as a chat log or a resizable panel.
  React.useLayoutEffect(() => {
    const menu = menuRef.current
    const form = inputRef.current?.form
    if (!isMenuOpen || !menu || !form || !menu.showPopover) return

    const view = menu.ownerDocument.defaultView!
    const viewport = view.visualViewport
    const place = () => {
      const rect = form.getBoundingClientRect()
      const top = viewport?.offsetTop ?? 0
      const bottom = top + (viewport?.height ?? view.innerHeight)
      const above = rect.top - top - 16
      const below = bottom - rect.bottom - 16
      const upward = above >= below
      const available = Math.max(0, upward ? above : below)
      Object.assign(menu.style, {
        position: "fixed",
        margin: "0",
        inset: "auto",
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        maxHeight: `min(16rem, 40dvh, ${available}px)`,
        top: `${upward ? rect.top - 8 : rect.bottom + 8}px`,
        transform: upward ? "translateY(-100%)" : "none",
      })
    }
    menu.popover = "manual"
    place()
    menu.showPopover()
    const observer = new ResizeObserver(place)
    observer.observe(form)
    view.addEventListener("resize", place)
    view.addEventListener("scroll", place, true)
    viewport?.addEventListener("resize", place)
    viewport?.addEventListener("scroll", place)
    return () => {
      observer.disconnect()
      view.removeEventListener("resize", place)
      view.removeEventListener("scroll", place, true)
      viewport?.removeEventListener("resize", place)
      viewport?.removeEventListener("scroll", place)
      if (menu.matches(":popover-open")) menu.hidePopover()
    }
  }, [isMenuOpen])

  React.useLayoutEffect(() => {
    if (!isMenuOpen || !pickWithKeys.current) return
    pickWithKeys.current = false
    const menu = menuRef.current
    const option = menu?.querySelector<HTMLElement>("[data-active]")
    if (!option || !menu) return
    const bounds = menu.getBoundingClientRect()
    const item = option.getBoundingClientRect()
    if (item.bottom > bounds.bottom) menu.scrollTop += item.bottom - bounds.bottom
    if (item.top < bounds.top) menu.scrollTop -= bounds.top - item.top
  }, [activeItem, isMenuOpen])

  const addFiles = (files: File[]) => {
    if (disabled || !allowAttachments || files.length === 0) return
    const allowed = files.filter((file) => acceptsFile(file, accept))
    const rejected = files.filter((file) => !allowed.includes(file))
    const describe = labels.unsupportedFiles ?? defaultPromptBarLabels.unsupportedFiles!
    setFileError(rejected.length ? describe(rejected.map((file) => file.name).join(", ")) : "")
    if (allowed.length) setAttachments([...attachments, ...allowed])
    inputRef.current?.focus()
  }

  React.useLayoutEffect(() => {
    const input = inputRef.current
    if (!input) return

    // Grow with the text up to a limit, then scroll.
    input.style.height = "0px"
    input.style.height = `${Math.min(input.scrollHeight, MAX_INPUT_HEIGHT)}px`
    input.style.overflowY = input.scrollHeight > MAX_INPUT_HEIGHT ? "auto" : "hidden"

    if (pendingCaret.current !== null) {
      input.setSelectionRange(pendingCaret.current, pendingCaret.current)
      pendingCaret.current = null
    }
  }, [value])

  const changeValue = (next: string, nextCaret: number) => {
    setValue(next)
    setCaret(nextCaret)
    setActiveIndex(0)
    setDismissedAt(null)
  }

  const insertItem = (item: PromptBarItem) => {
    if (!suggestion) return

    const trigger = suggestion.kind === "mention" ? "@" : "/"
    const inserted = `${trigger}${item.label} `
    const nextCaret = suggestion.start + inserted.length
    pendingCaret.current = nextCaret
    changeValue(value.slice(0, suggestion.start) + inserted + value.slice(caret), nextCaret)
    onItemSelect?.(item, suggestion.kind)
    inputRef.current?.focus()
  }

  const text = value.trim()
  const isStoppable = onStop !== undefined
  const canSend = !disabled && !isStoppable && (text !== "" || attachments.length > 0)

  // Stop becomes Send again, often a disabled one. Hand focus to the field once
  // it can take it, unless the person has already moved somewhere else.
  React.useEffect(() => {
    if (!shouldRefocusInput.current || isStoppable || disabled) return
    shouldRefocusInput.current = false
    if (document.activeElement === sendButtonRef.current) inputRef.current?.focus()
  }, [isStoppable, disabled])

  const send = () => {
    if (!canSend) return
    onSubmit({ text, attachments, model: models?.length ? model : undefined })
    changeValue("", 0)
    setAttachments([])
    setFileError("")
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter confirms an in-progress IME composition; it must not send or pick.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (isMenuOpen) {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        setDismissedAt(value)
        return
      }
      if (matches.length > 0) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault()
          pickWithKeys.current = true
          const step = event.key === "ArrowDown" ? 1 : matches.length - 1
          setActiveIndex((current) => (Math.min(current, matches.length - 1) + step) % matches.length)
          return
        }
        if ((event.key === "Enter" && !event.shiftKey) || (event.key === "Tab" && !event.shiftKey)) {
          event.preventDefault()
          if (activeItem) insertItem(activeItem)
          return
        }
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  const optionId = (item: PromptBarItem) => `${listId}-${item.id}`
  const selectedModel = models?.find((item) => item.id === model)
  const simple = !allowAttachments && !attachments.length && !models?.length && !actions
  return (
    <form
      data-hui-ai=""
      data-slot="prompt-bar"
      data-disabled={disabled ? "" : undefined}
      className={cn("@container/composer relative w-full min-w-0", className)}
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      {...props}
      onDragOver={(event) => {
        props.onDragOver?.(event)
        if (event.defaultPrevented || !allowAttachments || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        event.dataTransfer.dropEffect = disabled ? "none" : "copy"
        if (!disabled) setDragging(true)
      }}
      onDragLeave={(event) => {
        props.onDragLeave?.(event)
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
        setDragging(false)
      }}
      onDrop={(event) => {
        setDragging(false)
        props.onDrop?.(event)
        if (event.defaultPrevented || !allowAttachments || !event.dataTransfer.files.length) return
        event.preventDefault()
        addFiles(Array.from(event.dataTransfer.files))
      }}
      onPaste={(event) => {
        props.onPaste?.(event)
        if (event.defaultPrevented || event.target !== inputRef.current || !allowAttachments || !event.clipboardData.files.length) return
        event.preventDefault()
        addFiles(Array.from(event.clipboardData.files))
      }}
    >
      {dragging && allowAttachments && !disabled && (
        <div
          data-slot="prompt-bar-drop"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2 rounded-[var(--hui-radius-frame)] border border-dashed border-[var(--hui-color-border-accent-emphasis)] bg-[var(--hui-color-background-base-primary)] text-sm font-medium text-[var(--hui-color-foreground-accent-primary)]"
        >
          <PaperclipIcon aria-hidden="true" className="size-4" />
          {labels.dropFiles}
        </div>
      )}
      {isMenuOpen && (
        <div
          ref={menuRef}
          data-hui-ai=""
          data-slot="prompt-bar-suggestions"
          className={cn(
            "absolute inset-x-0 bottom-full z-10 mb-[var(--hui-space-3)] max-h-[min(16rem,40dvh)] overflow-y-auto overscroll-contain rounded-[var(--hui-radius-4)] border-[length:var(--hui-border-width-surface)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay)]",
            bodyText
          )}
        >
          {matches.length > 0 ? (
            <div
              id={listId}
              role="listbox"
              aria-label={suggestion?.kind === "mention" ? labels.mentions : labels.commands}
            >
              {matches.map((item, index) => {
                const isActive = item === activeItem
                return (
                  <div
                    key={item.id}
                    id={optionId(item)}
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive ? "" : undefined}
                    // Keep focus in the field, so typing continues after a pick.
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => insertItem(item)}
                    className="flex min-w-0 cursor-pointer items-center gap-[var(--hui-space-3)] rounded-[var(--hui-radius-2)] px-[var(--hui-space-3)] py-[var(--hui-space-3)] data-active:bg-[var(--hui-color-background-overlay-hover,var(--hui-color-background-base-primary-hover))]"
                  >
                    {item.icon && (
                      <span
                        aria-hidden="true"
                        className="flex size-4 shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-4"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0 max-w-full truncate [font-weight:var(--hui-font-weight-semibold)]">
                      {suggestion?.kind === "command" ? `/${item.label}` : item.label}
                    </span>
                    {item.description && (
                      <span
                        className={cn(
                          "ms-auto min-w-0 truncate text-[var(--hui-color-foreground-base-secondary)]",
                          smallText
                        )}
                      >
                        {item.description}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="m-0 px-[var(--hui-space-3)] py-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-secondary)]">
              {labels.noMatches(suggestion?.query ?? "")}
            </p>
          )}
        </div>
      )}

      {hasSuggestions && (
        <span role="status" className="sr-only">
          {isMenuOpen
            ? matches.length > 0
              ? labels.suggestionCount(matches.length)
              : labels.noMatches(suggestion?.query ?? "")
            : ""}
        </span>
      )}

      <div
        data-slot="prompt-bar-field"
        className={cn(
          "flex min-w-0 rounded-[var(--hui-radius-5)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[0_1px_3px_#00000009,0_5px_18px_#00000007] motion-safe:[transition:var(--hui-transition-interactive)] not-focus-within:not-in-data-disabled:hover:border-[var(--hui-color-border-base-tertiary)] focus-within:border-[var(--hui-accent-8)] focus-within:ring-2 focus-within:ring-[var(--hui-accent-3)] in-data-disabled:border-[var(--hui-color-border-base-primary)] in-data-disabled:bg-[var(--hui-color-background-base-secondary)] in-data-disabled:shadow-none",
          simple ? "items-end gap-2 p-2" : "flex-col gap-3 p-2.5"
        )}
      >
        {attachments.length > 0 && (
          <ul
            role="list"
            aria-label={labels.attachments}
            data-slot="prompt-bar-attachments"
            className="m-0 flex max-h-32 list-none flex-wrap gap-[var(--hui-space-2)] overflow-y-auto p-0.5"
          >
            {attachments.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                className={cn(
                  "flex min-w-0 max-w-full items-center gap-2 rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] py-1 ps-2.5 pe-1 text-[var(--hui-color-foreground-base-primary)] tabular-nums",
                  smallText
                )}
              >
                <FileIcon aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-accent-11)]" />
                <span className="min-w-0 truncate" title={file.name}>
                  {file.name}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-[var(--hui-space-7)] rounded-[var(--hui-radius-1)] not-disabled:hover:bg-[var(--hui-color-background-neutral-secondary)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary-hover)]"
                  disabled={disabled}
                  aria-label={labels.removeAttachment(file.name)}
                  onClick={() => {
                    setAttachments(attachments.filter((_, position) => position !== index))
                    inputRef.current?.focus()
                  }}
                >
                  <CloseIcon aria-hidden="true" className="size-3" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        {allowAttachments && fileError && (
          <p role="alert" className={cn("m-0 px-2 text-[var(--hui-color-foreground-danger-primary)] [overflow-wrap:anywhere]", smallText)}>
            {fileError}
          </p>
        )}
        <textarea
          ref={inputRef}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          rows={1}
          data-slot="prompt-bar-input"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={labels.prompt}
          // A textarea cannot take the combobox role, so it stays a text box that
          // points at the list and its active option.
          {...(hasSuggestions && {
            "aria-autocomplete": "list" as const,
            "aria-haspopup": "listbox" as const,
            "aria-controls": isMenuOpen && matches.length > 0 ? listId : undefined,
            "aria-activedescendant": isMenuOpen && activeItem ? optionId(activeItem) : undefined,
          })}
          onChange={(event) => changeValue(event.target.value, event.target.selectionStart)}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
          onKeyDown={handleKeyDown}
          className={cn(
            "m-0 box-border block min-h-[calc(2lh+var(--hui-space-2))] [font-family:var(--hui-font-body)] caret-[var(--hui-accent-11)] w-full min-w-0 resize-none border-0 bg-transparent px-[var(--hui-space-3)] pt-1.5 pb-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-primary)] outline-none [overflow-wrap:anywhere] placeholder:text-[var(--hui-color-foreground-base-secondary)] disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-tertiary)]",
            "[font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-large))] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:1.5]",
            simple && "min-h-9 flex-1 py-1.5"
          )}
        />

        <div
          data-slot="prompt-bar-controls"
          className={cn("flex min-w-0 flex-wrap items-center gap-2 @max-[16rem]/composer:gap-1", simple && "shrink-0")}
        >
          {allowAttachments && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                accept={accept}
                tabIndex={-1}
                onChange={(event) => {
                  const added = Array.from(event.target.files ?? [])
                  addFiles(added)
                  // Clear the input so choosing the same file again still fires a change.
                  event.target.value = ""
                  inputRef.current?.focus()
                }}
              />
              <Button
                variant="outline"
                size="icon"
                className="rounded-full @max-[16rem]/composer:size-8 border-[var(--hui-color-border-base-secondary)] bg-transparent text-[var(--hui-color-foreground-base-primary)] shadow-none [&_svg]:size-[18px]"
                disabled={disabled}
                aria-label={labels.attach}
                onClick={() => fileInputRef.current?.click()}
              >
                <PaperclipIcon strokeWidth={1.7} aria-hidden="true" />
              </Button>
            </>
          )}

          {models && models.length > 0 && (
            <Menu>
              <MenuTrigger
                disabled={disabled}
                render={
                  // Default size, so its hit area matches Attach and Send in the same row.
                  <Button
                    variant="outline"
                    className="min-w-0 max-w-full shrink gap-1.5 rounded-full border-[var(--hui-color-border-base-secondary)] bg-transparent px-3 @max-[16rem]/composer:min-h-8 @max-[16rem]/composer:gap-1 @max-[16rem]/composer:px-2 [font-size:13px] [font-weight:var(--hui-font-weight-medium)] shadow-none"
                  />
                }
              >
                <span className="sr-only">{labels.model}: </span>
                {selectedModel?.icon}
                <span className="min-w-0 truncate" title={selectedModel?.label}>
                  {selectedModel?.label ?? labels.model}
                </span>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
                />
              </MenuTrigger>
              <MenuPopup data-hui-ai="" align="start" className="min-w-52 [&_svg]:size-4">
                <MenuRadioGroup value={model} onValueChange={(next) => setModel(String(next))}>
                  {models.map((item) => (
                    <MenuRadioItem key={item.id} value={item.id}>
                      <span className="flex min-w-0 items-center justify-between gap-[var(--hui-space-4)]">
                        <span className="flex min-w-0 items-center gap-[var(--hui-space-2)]">
                          {item.icon}
                          <span className="min-w-0 truncate">{item.label}</span>
                        </span>
                        {item.description && (
                          <span className="shrink-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
                            {item.description}
                          </span>
                        )}
                      </span>
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuPopup>
            </Menu>
          )}

          <div
            data-slot="prompt-bar-actions"
            className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-[var(--hui-space-2)] @max-[16rem]/composer:gap-0.5"
          >
            {actions}
            {/* One button for both, so focus stays put when a reply starts. */}
            <Button
              ref={sendButtonRef}
              type={isStoppable ? "button" : "submit"}
              size="icon"
              className="rounded-full @max-[16rem]/composer:size-8 [&_svg]:size-[18px] disabled:bg-[var(--hui-neutral-4)] disabled:text-[var(--hui-color-foreground-base-secondary)]"
              disabled={!isStoppable && !canSend}
              aria-label={isStoppable ? labels.stop : labels.send}
              onClick={
                onStop &&
                ((event) => {
                  // The button may be a submit button again by the time the click
                  // finishes. Without this, stopping would also send the draft.
                  event.preventDefault()
                  shouldRefocusInput.current = true
                  onStop()
                })
              }
            >
              {isStoppable ? (
                <SquareIcon aria-hidden="true" fill="currentColor" className="size-3" />
              ) : (
                <ArrowUpIcon aria-hidden="true" strokeWidth={2.2} />
              )}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

export { PromptBar }
