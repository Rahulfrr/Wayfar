import * as React from "react";

export type FrameStyle = "editorial" | "scrapbook";
export type AspectRatio = "portrait" | "landscape" | "square" | "wide";

export interface KeepsakeFrameProps {
  src: string;
  alt: string;
  caption?: string;
  dateStamp?: string;
  variant?: FrameStyle;
  aspect?: AspectRatio;
  tilt?: "none" | "left" | "right";
  className?: string;
}

const aspectClasses: Record<AspectRatio, string> = {
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  square: "aspect-square",
  wide: "aspect-[16/10]",
};

const tiltClasses: Record<NonNullable<KeepsakeFrameProps["tilt"]>, string> = {
  none: "",
  left: "-rotate-1 hover:rotate-0",
  right: "rotate-1 hover:rotate-0",
};

export function KeepsakeFrame({
  src,
  alt,
  caption,
  dateStamp,
  variant = "editorial",
  aspect = "portrait",
  tilt = "none",
  className = "",
}: KeepsakeFrameProps) {
  if (variant === "scrapbook") {
    return (
      <figure
        className={`scrapbook-frame inline-block w-full ${tiltClasses[tilt]} ${className}`.trim()}
      >
        <div className={`relative w-full overflow-hidden bg-[#E6E0D3] ${aspectClasses[aspect]}`}>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />
        </div>
        {(caption || dateStamp) && (
          <figcaption className="mt-3 flex items-baseline justify-between gap-3 px-1">
            {caption && (
              <span className="font-serif text-base text-[#142B35] leading-snug">
                {caption}
              </span>
            )}
            {dateStamp && (
              <span className="eyebrow-label shrink-0 text-[11px] text-[#6C7D84]">
                {dateStamp}
              </span>
            )}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className={`group w-full ${className}`.trim()}>
      <div
        className={`relative w-full overflow-hidden rounded-[2px] bg-[#E6E0D3] border border-[#142B35]/10 ${aspectClasses[aspect]}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142B35]/15 via-transparent to-transparent opacity-60" />
      </div>
      {(caption || dateStamp) && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#142B35]/10 pb-2.5">
          {caption && (
            <span className="text-sm text-[#43565E]">{caption}</span>
          )}
          {dateStamp && (
            <span className="eyebrow-label shrink-0 text-[11px] text-[#7C9685]">
              {dateStamp}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}