"use client";

import React, { useEffect, useState } from "react";
import type { ArtworkVariant } from "@/locales/types";

interface ProductArtProps {
  variant: ArtworkVariant;
  bgFrom: string;
  bgTo: string;
  accent: string;
  title: string;
  imageUrl?: string;
}

export function ProductArt({
  variant,
  bgFrom,
  bgTo,
  accent,
  title,
  imageUrl,
}: ProductArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showImage = Boolean(imageUrl && imageUrl.trim() && !imgFailed);

  return (
    <div
      className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-t-2xl"
      style={{
        background: `linear-gradient(135deg, ${bgFrom} 0%, ${bgTo} 100%)`,
      }}
      aria-label={title}
    >
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      ) : (
        <>
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-25"
            style={{ backgroundColor: accent }}
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full opacity-15"
            style={{ backgroundColor: accent }}
          />
          <svg
            viewBox="0 0 180 140"
            className="relative h-32 w-40 drop-shadow-sm"
            role="img"
            aria-hidden="true"
          >
            {(variant === "chocolate-truffle-cake" ||
              variant === "red-velvet-cake" ||
              variant === "vanilla-berry-cake" ||
              variant === "butterscotch-cake") && (
              <g>
                <ellipse cx="90" cy="116" rx="58" ry="10" fill="#3E2723" opacity="0.18" />
                <rect x="78" y="108" width="24" height="10" rx="3" fill="#D7CCC8" />
                <ellipse cx="90" cy="108" rx="54" ry="8" fill="#FFFDF9" stroke="#D7CCC8" strokeWidth="2" />
                <path
                  d="M44 68 L136 68 L136 100 Q90 112 44 100 Z"
                  fill={
                    variant === "chocolate-truffle-cake"
                      ? "#4E342E"
                      : variant === "red-velvet-cake"
                        ? "#BE123C"
                        : variant === "butterscotch-cake"
                          ? "#D97706"
                          : "#FDE68A"
                  }
                />
                <path
                  d="M44 85 Q90 95 136 85 L136 90 Q90 100 44 90 Z"
                  fill={variant === "chocolate-truffle-cake" ? "#3E2723" : "#FFFDF9"}
                  opacity="0.9"
                />
                <ellipse
                  cx="90"
                  cy="68"
                  rx="46"
                  ry="12"
                  fill={
                    variant === "chocolate-truffle-cake"
                      ? "#3E2723"
                      : variant === "red-velvet-cake"
                        ? "#FFFDF9"
                        : variant === "butterscotch-cake"
                          ? "#FEF3C7"
                          : "#FFF1F2"
                  }
                />
                <path
                  d="M44 68 Q52 84 60 72 Q68 88 76 74 Q88 92 98 73 Q108 86 118 72 Q128 84 136 68"
                  fill={
                    variant === "chocolate-truffle-cake"
                      ? "#271714"
                      : variant === "red-velvet-cake"
                        ? "#FFFDF9"
                        : variant === "butterscotch-cake"
                          ? "#B45309"
                          : "#E11D48"
                  }
                />
                <circle cx="72" cy="60" r="6" fill={variant === "butterscotch-cake" ? "#B45309" : "#E11D48"} />
                <circle cx="90" cy="56" r="7" fill={variant === "butterscotch-cake" ? "#D97706" : "#BE123C"} />
                <circle cx="108" cy="60" r="6" fill={variant === "butterscotch-cake" ? "#92400E" : "#E11D48"} />
                <rect x="88" y="34" width="4" height="17" rx="2" fill="#D97706" />
                <path d="M90 22 Q95 29 90 34 Q85 29 90 22 Z" fill="#F59E0B" />
                <circle cx="90" cy="29" r="2" fill="#FEF3C7" />
              </g>
            )}

            {variant === "cupcake" && (
              <g>
                <ellipse cx="90" cy="116" rx="44" ry="8" fill="#3E2723" opacity="0.16" />
                <polygon points="56,74 124,74 114,112 66,112" fill="#D97706" />
                <line x1="72" y1="74" x2="77" y2="112" stroke="#FEF3C7" strokeWidth="2" opacity="0.55" />
                <line x1="90" y1="74" x2="90" y2="112" stroke="#FEF3C7" strokeWidth="2" opacity="0.55" />
                <line x1="108" y1="74" x2="103" y2="112" stroke="#FEF3C7" strokeWidth="2" opacity="0.55" />
                <path d="M48 74 Q48 54 90 54 Q132 54 132 74 Q90 84 48 74 Z" fill="#FFFDF9" stroke={accent} strokeWidth="2" />
                <path d="M58 58 Q62 38 90 38 Q118 38 122 58 Z" fill={accent} opacity="0.2" />
                <path d="M68 48 Q90 24 112 48 Z" fill="#FFF1F2" stroke={accent} strokeWidth="1.5" />
                <circle cx="90" cy="28" r="7" fill="#E11D48" />
                <path d="M90 21 Q95 14 100 17" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}

            {variant === "giftbox" && (
              <g>
                <ellipse cx="90" cy="116" rx="54" ry="9" fill="#3E2723" opacity="0.16" />
                <rect x="44" y="58" width="92" height="54" rx="8" fill="#FFFDF9" stroke={accent} strokeWidth="3" />
                <rect x="38" y="42" width="104" height="20" rx="6" fill={accent} />
                <rect x="82" y="42" width="16" height="70" fill="#D97706" opacity="0.9" />
                <path d="M90 42 Q68 20 62 36 Q68 44 90 42 Z" fill="#D97706" />
                <path d="M90 42 Q112 20 118 36 Q112 44 90 42 Z" fill="#F59E0B" />
                <circle cx="90" cy="42" r="5" fill="#FEF3C7" />
              </g>
            )}

            {variant === "jar-cake" && (
              <g>
                <ellipse cx="90" cy="116" rx="42" ry="8" fill="#3E2723" opacity="0.16" />
                <rect x="58" y="42" width="64" height="72" rx="14" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2.5" />
                <rect x="61" y="92" width="58" height="18" rx="6" fill="#4E342E" />
                <rect x="61" y="76" width="58" height="14" fill="#FFF1F2" />
                <rect x="61" y="60" width="58" height="15" fill="#795548" />
                <rect x="61" y="46" width="58" height="13" rx="4" fill="#FDE68A" />
                <rect x="54" y="32" width="72" height="12" rx="5" fill="#D97706" />
                <circle cx="80" cy="52" r="2.5" fill="#E11D48" />
                <circle cx="98" cy="51" r="2.5" fill="#3E2723" />
              </g>
            )}

            {variant === "pastry-box" && (
              <g>
                <ellipse cx="90" cy="116" rx="56" ry="9" fill="#3E2723" opacity="0.16" />
                <polygon points="44,104 96,104 96,66 44,82" fill="#4E342E" />
                <polygon points="44,82 96,66 106,54 58,68" fill="#FFFDF9" />
                <polygon points="44,88 96,74 96,79 44,93" fill="#FFF1F2" />
                <circle cx="76" cy="64" r="5" fill="#E11D48" />
                <polygon points="84,108 136,108 136,70 84,86" fill="#BE123C" />
                <polygon points="84,86 136,70 142,60 94,74" fill="#FFFDF9" />
                <polygon points="84,94 136,79 136,84 84,99" fill="#FEF3C7" />
                <circle cx="114" cy="69" r="5" fill="#D97706" />
              </g>
            )}

            {(variant === "mango-icecream" ||
              variant === "vanilla-tub" ||
              variant === "chocolate-tub") && (
              <g>
                <ellipse cx="90" cy="116" rx="46" ry="8" fill="#3E2723" opacity="0.16" />
                <circle
                  cx="75"
                  cy="56"
                  r="20"
                  fill={
                    variant === "mango-icecream"
                      ? "#F59E0B"
                      : variant === "chocolate-tub"
                        ? "#5D4037"
                        : "#FEF3C7"
                  }
                />
                <circle
                  cx="104"
                  cy="58"
                  r="19"
                  fill={
                    variant === "mango-icecream"
                      ? "#FBBF24"
                      : variant === "chocolate-tub"
                        ? "#3E2723"
                        : "#FFFDF9"
                  }
                />
                <circle
                  cx="90"
                  cy="44"
                  r="18"
                  fill={
                    variant === "mango-icecream"
                      ? "#D97706"
                      : variant === "chocolate-tub"
                        ? "#4E342E"
                        : "#FDE68A"
                  }
                />
                <path d="M50 66 L130 66 L120 112 L60 112 Z" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2.5" />
                <path d="M55 82 L125 82 L122 98 L58 98 Z" fill={accent} opacity="0.9" />
                <rect x="46" y="61" width="88" height="9" rx="4" fill={accent} />
                <path d="M108 42 L124 22" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}

            {variant === "kulfi-special" && (
              <g>
                <ellipse cx="90" cy="118" rx="48" ry="8" fill="#3E2723" opacity="0.16" />
                <rect x="66" y="88" width="8" height="28" rx="4" fill="#A16207" />
                <rect x="106" y="88" width="8" height="28" rx="4" fill="#A16207" />
                <path d="M52 92 L58 38 Q70 22 82 38 L88 92 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                <path d="M92 92 L98 38 Q110 22 122 38 L128 92 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
                <circle cx="65" cy="52" r="2.5" fill="#15803D" />
                <circle cx="74" cy="66" r="2.2" fill="#15803D" />
                <circle cx="62" cy="78" r="2" fill="#B45309" />
                <circle cx="105" cy="50" r="2.5" fill="#15803D" />
                <circle cx="114" cy="68" r="2.2" fill="#15803D" />
                <circle cx="103" cy="80" r="2" fill="#E11D48" />
              </g>
            )}

            {(variant === "dark-bar" || variant === "hazelnut-bar") && (
              <g>
                <ellipse cx="90" cy="114" rx="52" ry="9" fill="#3E2723" opacity="0.18" />
                <g transform="rotate(-8 90 70)">
                  <rect
                    x="44"
                    y="34"
                    width="92"
                    height="74"
                    rx="8"
                    fill={variant === "dark-bar" ? "#3E2723" : "#78350F"}
                  />
                  {[0, 1, 2].map((col) =>
                    [0, 1].map((row) => (
                      <rect
                        key={`${col}-${row}`}
                        x={52 + col * 27}
                        y={42 + row * 30}
                        width="22"
                        height="24"
                        rx="4"
                        fill={variant === "dark-bar" ? "#5D4037" : "#92400E"}
                      />
                    ))
                  )}
                  {variant === "hazelnut-bar" && (
                    <>
                      <circle cx="64" cy="54" r="3" fill="#FDE68A" />
                      <circle cx="92" cy="84" r="3.2" fill="#FDE68A" />
                      <circle cx="118" cy="54" r="2.8" fill="#FEF3C7" />
                    </>
                  )}
                  <path d="M40 76 L140 76 L138 110 L42 110 Z" fill="#D97706" />
                  <path d="M40 76 L140 76 L136 86 L44 86 Z" fill="#FDE68A" opacity="0.55" />
                </g>
              </g>
            )}

            {(variant === "assorted-box" || variant === "truffle-box") && (
              <g>
                <ellipse cx="90" cy="116" rx="56" ry="9" fill="#3E2723" opacity="0.18" />
                <rect x="38" y="42" width="104" height="68" rx="10" fill="#FFFDF9" stroke={accent} strokeWidth="3" />
                <rect x="46" y="50" width="88" height="52" rx="6" fill="#F7EBDA" />
                {[
                  { x: 64, y: 64, c: "#3E2723" },
                  { x: 90, y: 64, c: "#E11D48" },
                  { x: 116, y: 64, c: "#78350F" },
                  { x: 64, y: 88, c: "#D97706" },
                  { x: 90, y: 88, c: "#4E342E" },
                  { x: 116, y: 88, c: "#5D4037" },
                ].map((dot, idx) => (
                  <g key={idx}>
                    <circle cx={dot.x} cy={dot.y} r="9.5" fill={dot.c} />
                    <circle cx={dot.x - 2} cy={dot.y - 2} r="3" fill="#FFFDF9" opacity="0.25" />
                  </g>
                ))}
                <path d="M38 42 Q90 24 142 42" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
              </g>
            )}
          </svg>
        </>
      )}
    </div>
  );
}
