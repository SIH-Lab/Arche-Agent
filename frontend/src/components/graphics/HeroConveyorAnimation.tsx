"use client";

import React from "react";

/**
 * Exact isometric conveyor -> Arche Engine cube -> Verified decision card animation.
 * Solid vertical-walled 3D rounded slabs eliminate corner gaps/notches, matching Aoutive precision.
 */
export function HeroConveyorAnimation() {
  const inputTiles = [
    { delay: "0s", glyph: "mail" },
    { delay: "-1.8s", glyph: "link" },
    { delay: "-3.6s", glyph: "doc" },
    { delay: "-5.4s", glyph: "icp" },
  ];

  // Staggered by 3.2s over 9.6s: each card morphs from queued wireframe spinner into solid Verified card at the laser trigger!
  const outputCards = [
    { delay: "-4.8s", title: "Qualified", subtitle: "Workflow Executed" },
    { delay: "-1.6s", title: "Verified", subtitle: "84.2 Fit · Approved" },
    { delay: "-8.0s", title: "Qualified", subtitle: "Workflow Executed" },
  ];

  // Extrusion offsets for molded vertical-walled 3D card bases (no corner gaps!)
  const solidSlabLayers = [12, 10, 8, 6, 4, 2];
  const skeletonSlabLayers = [8, 6, 4, 2];

  return (
    <div className="relative mx-auto w-full max-w-[820px] select-none pt-1 pb-1">
      <svg
        viewBox="0 0 1040 480"
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Animated isometric Arche workflow pipeline: company sources entering the Arche engine cube and emerging as verified decision cards"
      >
        <defs>
          <clipPath id="arche-in-clip">
            <polygon points="60,-90 404,40 404,310 60,210" />
          </clipPath>
          <linearGradient id="arche-door-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F5F6" />
            <stop offset="100%" stopColor="#E4E4E7" />
          </linearGradient>
          <linearGradient id="arche-top-glow" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#1C1C1E" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#1C1C1E" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 1. LEFT INTAKE CONVEYOR TRACK */}
        <g>
          <polygon
            points="96,76 178,28 480,202 398,250"
            fill="#FFFFFF"
            stroke="#1C1C1E"
            strokeWidth="1.25"
          />
          <polygon
            points="96,76 398,250 398,272 96,98"
            fill="#FAFAFA"
            stroke="#1C1C1E"
            strokeWidth="1.25"
          />
          {[0, 1, 2, 3].map((idx) => (
            <ellipse
              key={idx}
              cx={148 + idx * 72}
              cy={117 + idx * 41.5}
              rx="2.6"
              ry="4.2"
              fill="#1C1C1E"
            />
          ))}
        </g>

        {/* 2. UPRIGHT DOMINO-FACING DARK TILES (Matching rounded backplate + front face) */}
        <g clipPath="url(#arche-in-clip)">
          {inputTiles.map((tile, idx) => (
            <g
              key={idx}
              className="arche-conveyor-in"
              style={{ animationDelay: tile.delay }}
            >
              <g transform="translate(274, 128)">
                {/* Extruded matching rounded backplate offset cleanly along conveyor axis (-4.5, -2.5) */}
                <g transform="matrix(0.866, -0.5, 0, 1, -4.5, -2.5)">
                  <rect
                    x="-24"
                    y="-24"
                    width="48"
                    height="48"
                    rx="8"
                    fill="#3F3F46"
                    stroke="#141416"
                    strokeWidth="1.2"
                  />
                </g>
                {/* Crisp white perimeter bezel + dark tile face with white glyph */}
                <g transform="matrix(0.866, -0.5, 0, 1, 0, 0)">
                  <rect
                    x="-24"
                    y="-24"
                    width="48"
                    height="48"
                    rx="8"
                    fill="#141416"
                    stroke="#F4F4F5"
                    strokeWidth="1.5"
                  />
                  <g stroke="#FFFFFF" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {tile.glyph === "mail" && (
                      <>
                        <rect x="-10" y="-7.5" width="20" height="15" rx="2" />
                        <polyline points="-9,-5.5 0,1.5 9,-5.5" />
                      </>
                    )}
                    {tile.glyph === "link" && (
                      <>
                        <circle cx="0" cy="0" r="9.5" />
                        <ellipse cx="0" cy="0" rx="4" ry="9.5" />
                        <line x1="-9.5" y1="0" x2="9.5" y2="0" />
                      </>
                    )}
                    {tile.glyph === "doc" && (
                      <>
                        <rect x="-8" y="-10" width="16" height="20" rx="1.8" />
                        <line x1="-4" y1="-4" x2="4" y2="-4" />
                        <line x1="-4" y1="1" x2="4" y2="1" />
                        <line x1="-4" y1="6" x2="1.5" y2="6" />
                      </>
                    )}
                    {tile.glyph === "icp" && (
                      <>
                        <circle cx="0" cy="0" r="9.5" />
                        <circle cx="0" cy="0" r="4.2" />
                        <circle cx="0" cy="0" r="1.2" fill="#FFFFFF" />
                      </>
                    )}
                  </g>
                </g>
              </g>
            </g>
          ))}
        </g>

        {/* 3. OUTGOING TRIGGER LASER RAY FROM BOTTOM-CENTER OF GATE SHUTTER */}
        <g>
          <line
            x1="555"
            y1="294"
            x2="634"
            y2="340"
            stroke="#1C1C1E"
            strokeWidth="1.35"
            opacity="0.72"
          />
          <circle cx="595" cy="317" r="5" fill="#FFFFFF" stroke="#1C1C1E" strokeWidth="1.35" />
          <circle cx="607" cy="324" r="2.2" fill="#1C1C1E" />
        </g>

        {/* 4. MOLDED OUTPUT CARDS SLIDING SMOOTHLY TOP-RIGHT -> BOTTOM-LEFT */}
        <g>
          {outputCards.map((card, idx) => (
            <g
              key={idx}
              className="arche-lane-item"
              style={{ animationDelay: card.delay }}
            >
              <g transform="translate(656, 362)">
                {/* PHASE A: Queued wireframe spinner card (fades out across laser ray) */}
                <g
                  className="arche-skeleton-layer"
                  style={{ animationDelay: card.delay }}
                >
                  {skeletonSlabLayers.map((dy) => (
                    <g key={dy} transform={`matrix(0.866, -0.5, 0.866, 0.5, 0, ${dy})`}>
                      <rect
                        x="-58"
                        y="-58"
                        width="116"
                        height="116"
                        rx="14"
                        fill="#F4F4F5"
                        stroke="#D4D4D8"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                  <g transform="matrix(0.866, -0.5, 0.866, 0.5, 0, 0)">
                    <rect
                      x="-58"
                      y="-58"
                      width="116"
                      height="116"
                      rx="14"
                      fill="#FFFFFF"
                      stroke="#D4D4D8"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="0"
                      cy="-22"
                      r="11"
                      fill="none"
                      stroke="#A1A1AA"
                      strokeWidth="1.8"
                      strokeDasharray="3.5 3.5"
                    />
                    <rect x="-32" y="2" width="64" height="8" rx="4" fill="#E4E4E7" />
                    <rect x="-24" y="18" width="48" height="7" rx="3.5" fill="#F4F4F5" />
                  </g>
                </g>

                {/* PHASE B: Solid black-base Verified/Qualified card (crossfades in across laser ray!) */}
                <g
                  className="arche-verified-layer"
                  style={{ animationDelay: card.delay }}
                >
                  {/* Solid continuous stacked vertical wall layers -> ZERO V-notch corner gaps! */}
                  {solidSlabLayers.map((dy) => (
                    <g key={dy} transform={`matrix(0.866, -0.5, 0.866, 0.5, 0, ${dy})`}>
                      <rect
                        x="-58"
                        y="-58"
                        width="116"
                        height="116"
                        rx="14"
                        fill="#09090B"
                      />
                    </g>
                  ))}
                  <g transform="matrix(0.866, -0.5, 0.866, 0.5, 0, 0)">
                    <rect
                      x="-58"
                      y="-58"
                      width="116"
                      height="116"
                      rx="14"
                      fill="#FFFFFF"
                      stroke="#1C1C1E"
                      strokeWidth="1.4"
                    />
                    <circle cx="0" cy="-24" r="12" fill="#16A34A" />
                    <polyline
                      points="-5,-24 -1.5,-20.5 5.5,-27.5"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      fill="#1C1C1E"
                      fontSize="14.5"
                      fontWeight="600"
                      fontFamily="var(--font-geist-sans), sans-serif"
                    >
                      {card.title}
                    </text>
                    <text
                      x="0"
                      y="29"
                      textAnchor="middle"
                      fill="#52525B"
                      fontSize="10.5"
                      fontWeight="500"
                      fontFamily="var(--font-geist-sans), sans-serif"
                    >
                      {card.subtitle}
                    </text>
                  </g>
                </g>
              </g>
            </g>
          ))}
        </g>

        {/* 5. CENTRAL LARGE ARCHE ENGINE CUBE */}
        <g>
          <rect x="446" y="16" width="112" height="112" fill="url(#arche-top-glow)" />

          <polygon
            points="396,120 502,181 502,324 396,263"
            fill="#FAFAFA"
            stroke="#1C1C1E"
            strokeWidth="1.5"
          />
          <polygon
            points="414,158 468,189 468,266 414,235"
            fill="none"
            stroke="#D4D4D8"
            strokeWidth="1.2"
          />

          <polygon
            points="502,181 608,120 608,263 502,324"
            fill="#FFFFFF"
            stroke="#1C1C1E"
            strokeWidth="1.5"
          />

          <polygon
            points="502,59 608,120 502,181 396,120"
            fill="#FFFFFF"
            stroke="#1C1C1E"
            strokeWidth="1.5"
          />

          <g transform="matrix(0.866, -0.5, 0.866, 0.5, 502, 120)">
            <rect
              x="-34"
              y="-34"
              width="68"
              height="68"
              rx="11"
              fill="#141416"
              stroke="#09090B"
              strokeWidth="1.5"
            />
            <circle cx="-26" cy="-26" r="1.4" fill="rgba(255,255,255,0.28)" />
            <circle cx="26" cy="-26" r="1.4" fill="rgba(255,255,255,0.28)" />
            <circle cx="-26" cy="26" r="1.4" fill="rgba(255,255,255,0.28)" />
            <circle cx="26" cy="26" r="1.4" fill="rgba(255,255,255,0.28)" />
            <g transform="translate(-20, -15) scale(0.048)">
              <path
                d="M 345 6 Q 345 0 352 0 L 484 0 Q 491 0 491 6 C 544 174.9, 613.6 426.1, 836 420 L 836 617 C 624.7 613.9, 467.6 418.4, 418 228 C 368.4 418.4, 211.3 613.9, 0 617 L 0 420 C 222.4 426.1, 292 174.9, 345 6 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 418 410 Q 431.5 503.3 524 519 Q 431.5 534.7 418 628 Q 404.5 534.7 312 519 Q 404.5 503.3 418 410 Z"
                fill="#FFFFFF"
              />
            </g>
          </g>

          <circle cx="542" cy="186" r="5.5" fill="#141416" className="arche-led-pulse" />
          <circle cx="566" cy="172" r="5.5" fill="#FFFFFF" stroke="#1C1C1E" strokeWidth="1.4" />

          <polygon
            points="522,216 588,178 588,275 522,313"
            fill="url(#arche-door-grad)"
            stroke="#1C1C1E"
            strokeWidth="2.4"
          />
          <line x1="544" y1="203" x2="544" y2="300" stroke="#1C1C1E" strokeWidth="1" opacity="0.5" />
          <line x1="566" y1="191" x2="566" y2="287" stroke="#1C1C1E" strokeWidth="1" opacity="0.5" />
        </g>
      </svg>
    </div>
  );
}
