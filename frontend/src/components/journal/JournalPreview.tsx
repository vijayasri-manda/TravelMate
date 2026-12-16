import { ExternalLink } from "lucide-react";
import { Fragment } from "react";
import {
  parseSafeMarkdownBlocks,
  type InlineToken,
} from "@/utils/journalHelpers";

function renderInlineTokens(tokens: InlineToken[]) {
  return tokens.map((token, idx) => {
    if (token.type === "bold") {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {token.text}
        </strong>
      );
    }
    if (token.type === "italic") {
      return (
        <em key={idx} className="italic">
          {token.text}
        </em>
      );
    }
    if (token.type === "link") {
      return (
        <a
          key={idx}
          href={token.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-primary underline underline-offset-2 hover:text-primary/80"
        >
          {token.text}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      );
    }
    return <Fragment key={idx}>{token.text}</Fragment>;
  });
}

interface JournalPreviewProps {
  content: string;
}

export function JournalPreview({ content }: JournalPreviewProps) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-muted-foreground">
        Nothing written yet. Switch to Write mode to start drafting your story.
      </p>
    );
  }

  const blocks = parseSafeMarkdownBlocks(content);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-foreground">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          if (block.level === 1) {
            return (
              <h2 key={index} className="font-display text-2xl font-bold">
                {renderInlineTokens(block.tokens)}
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3 key={index} className="font-display text-xl font-bold">
                {renderInlineTokens(block.tokens)}
              </h3>
            );
          }
          return (
            <h4 key={index} className="font-display text-lg font-semibold">
              {renderInlineTokens(block.tokens)}
            </h4>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineTokens(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-1.5 pl-5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineTokens(item)}</li>
              ))}
            </ol>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line text-muted-foreground">
            {renderInlineTokens(block.tokens)}
          </p>
        );
      })}
    </div>
  );
}

