"use client";

import * as React from "react";
import { Search as SearchIcon, X as XIcon } from "honestui/icons";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/default/ui/input-group";
import { Label } from "@/registry/default/ui/label";

export default function InputGroupSearch() {
  const id = React.useId();
  const [query, setQuery] = React.useState("");

  return (
    <div className="grid w-full max-w-80 gap-[var(--hui-field-gap,6px)]">
      <Label htmlFor={id}>
        Search products
      </Label>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “lamp”"
          type="search"
        />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              aria-label="Clear search"
              onClick={() => setQuery("")}
              size="icon-xs"
            >
              <XIcon aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      <p className="text-[13px] text-muted-foreground" aria-live="polite">
        {query ? `Searching for ${query}` : "Enter a product name."}
      </p>
    </div>
  );
}
