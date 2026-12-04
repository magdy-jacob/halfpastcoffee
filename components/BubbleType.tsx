import type { ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
};

/**
 * Glossy 3D bubble lettering in pure CSS (see `.bubble` in globals.css).
 * The base layer carries the real text for screen readers; the fill and
 * shine layers are decorative copies stacked on top.
 */
export default function BubbleType({ text, as: Tag = "h1", className = "" }: Props) {
  return (
    <Tag className={`bubble ${className}`} aria-label={text}>
      <span className="bubble-base">{text}</span>
      <span className="bubble-fill" aria-hidden="true">
        {text}
      </span>
      <span className="bubble-shine" aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
