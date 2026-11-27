"use client";

import { CopyButton } from "@/components/common/copy-button";
import { cn } from "@/lib/utils";

function renderLine(line: string) {
  const tokenPattern = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/.*$|#.*$)/g;
  const parts = line.split(tokenPattern);

  return parts.map((part, index) => {
    if (!part) return null;
    if (part.startsWith("//") || part.startsWith("#")) {
      return (
        <span key={index} className="text-[oklch(0.62_0.02_140)]">
          {part}
        </span>
      );
    }
    if (
      (part.startsWith('"') && part.endsWith('"')) ||
      (part.startsWith("'") && part.endsWith("'"))
    ) {
      return (
        <span key={index} className="text-[oklch(0.83_0.12_95)]">
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function CodeBlock({
  code,
  filename,
  language = "typescript",
  showLineNumbers = true,
  className,
}: {
  code: string;
  filename?: string;
  language?: string;
  showLineNumbers?: boolean;
  className?: string;
}) {
  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <div
      className={cn(
        "code-surface overflow-hidden rounded-xl border border-white/10 shadow-2xl",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-white/15" />
            <span className="size-2 rounded-full bg-white/15" />
            <span className="size-2 rounded-full bg-white/15" />
          </div>
          <span className="truncate font-mono text-[11px] text-white/45">
            {filename ?? language}
          </span>
        </div>
        <CopyButton value={code} label="Copy code" className="text-white/50 hover:bg-white/10 hover:text-white" />
      </div>
      <pre className="overflow-x-auto p-4 text-[12.5px] leading-6 text-[oklch(0.9_0.01_120)]">
        <code className="font-mono">
          {lines.map((line, index) => (
            <span key={index} className="flex min-w-max">
              {showLineNumbers ? (
                <span
                  aria-hidden="true"
                  className="w-8 shrink-0 pr-4 text-right text-white/22 select-none"
                >
                  {index + 1}
                </span>
              ) : null}
              <span className="whitespace-pre">{renderLine(line) || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
