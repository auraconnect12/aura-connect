"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

export interface DynamicOption {
  value: string;
  label: string;
}

const CUSTOM_SENTINEL = "__cms_custom_entry__";

/**
 * Dynamic Select + Custom Input: lets admins choose from existing/preset options
 * OR enter any custom value inline without being locked to static dropdowns.
 */
export function DynamicSelectInput({
  value,
  onChange,
  options,
  placeholder = "Enter custom value...",
  className = "",
  allowCustom = true,
  normalizeValue,
}: {
  value: string;
  onChange: (next: string) => void;
  options: (string | DynamicOption)[];
  placeholder?: string;
  className?: string;
  allowCustom?: boolean;
  normalizeValue?: (raw: string) => string;
}) {
  const normalizedOptions: DynamicOption[] = React.useMemo(() => {
    const seen = new Set<string>();
    const out: DynamicOption[] = [];
    for (const opt of options) {
      const item =
        typeof opt === "string" ? { value: opt, label: opt } : opt;
      const key = item.value.trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ value: key, label: item.label || key });
    }
    if (value.trim() && !seen.has(value.trim())) {
      out.push({ value: value.trim(), label: value.trim() });
    }
    return out;
  }, [options, value]);

  const [customMode, setCustomMode] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (customMode) {
      inputRef.current?.focus();
    }
  }, [customMode]);

  if (customMode && allowCustom) {
    return (
      <div className={`flex items-center gap-1.5 ${className}`}>
        <Input
          ref={inputRef}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(normalizeValue ? normalizeValue(raw) : raw);
          }}
          className="flex-1 bg-background"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setCustomMode(false)}
          title="Choose from existing options"
          className="h-9 px-2.5 text-xs shrink-0 gap-1"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
          <span className="hidden sm:inline">List</span>
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Select
        value={value}
        onValueChange={(next) => {
          if (!next) return;
          if (next === CUSTOM_SENTINEL) {
            setCustomMode(true);
            return;
          }
          onChange(next);
        }}
      >
        <SelectTrigger className="w-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {normalizedOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
          {allowCustom && (
            <SelectItem value={CUSTOM_SENTINEL} className="text-primary font-semibold">
              + Custom Value...
            </SelectItem>
          )}
        </SelectContent>
      </Select>
      {allowCustom && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setCustomMode(true)}
          title="Type custom value"
          aria-label="Type custom value"
          className="h-9 w-9 p-0 shrink-0"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
