import React from "react";
import type { MathToken } from "../types";

export const MathTokens: React.FC<{ tokens: MathToken[]; darkSurface?: boolean }> = ({
  tokens,
  darkSurface = true,
}) => {
  return (
    <span className="inline-flex items-center flex-wrap gap-y-1">
      {tokens.map((tok, i) => {
        if (tok.t === "txt") return <React.Fragment key={i}>{tok.v}</React.Fragment>;
        if (tok.t === "hl")
          return (
            <span
              key={i}
              className={`font-bold px-1.5 rounded-md ${
                darkSurface ? "text-[#ffd24a] bg-[#ffd24a]/10" : "text-[#a55c00] bg-[#ffb52e]/20"
              }`}
            >
              {tok.v}
            </span>
          );
        if (tok.t === "fr")
          return (
            <span key={i} className="fr">
              <i>{tok.n}</i>
              <i>{tok.d}</i>
            </span>
          );
        if (tok.t === "rt")
          return (
            <span key={i} className="rt">
              <b aria-hidden="true" />
              <i>{tok.v}</i>
            </span>
          );
        if (tok.t === "sup")
          return (
            <span key={i}>
              {tok.b}
              <sup className="text-[0.62em] ml-0.5">{tok.e}</sup>
            </span>
          );
        if (tok.t === "sub")
          return (
            <span key={i}>
              {tok.b}
              <sub className="text-[0.62em] ml-0.5">{tok.e}</sub>
            </span>
          );
        if (tok.t === "sys")
          return (
            <span key={i} className="sys">
              {tok.lines.map((ln, idx) => (
                <i key={idx}>{ln}</i>
              ))}
            </span>
          );
        return null;
      })}
    </span>
  );
};

export const MathDiagram: React.FC<{
  kind: "fraction" | "balance" | "proportion" | "root" | "parabola";
}> = ({ kind }) => {
  if (kind === "fraction") {
    return (
      <svg
        viewBox="0 0 280 96"
        className="w-[260px] h-[90px] rounded-xl bg-[#072b26]/90 border border-[#2a7d70]/45 p-2"
        aria-label="Kasrlar diagrammasi"
      >
        <text x="14" y="20" fill="#a9d8c8" fontSize="11" fontWeight="700" fontFamily="Nunito">
          1/4 + 2/4 = 3/4
        </text>
        {[0, 1, 2, 3].map((idx) => (
          <rect
            key={idx}
            x={14 + idx * 62}
            y={32}
            width={56}
            height={42}
            rx={6}
            fill={idx === 0 ? "#14b8b1" : idx <= 2 ? "#ffd06b" : "transparent"}
            fillOpacity={idx <= 2 ? 0.85 : 1}
            stroke="#dff5ec"
            strokeWidth={idx === 3 ? 1.8 : 1.2}
            strokeDasharray={idx === 3 ? "4 3" : undefined}
          />
        ))}
        <text x="42" y="58" textAnchor="middle" fill="#032d2b" fontSize="12" fontWeight="800">
          1/4
        </text>
        <text x="104" y="58" textAnchor="middle" fill="#3a2100" fontSize="12" fontWeight="800">
          1/4
        </text>
        <text x="166" y="58" textAnchor="middle" fill="#3a2100" fontSize="12" fontWeight="800">
          1/4
        </text>
        <text x="228" y="58" textAnchor="middle" fill="#a9d8c8" fontSize="12" fontWeight="700">
          1/4
        </text>
      </svg>
    );
  }

  if (kind === "balance") {
    return (
      <svg
        viewBox="0 0 280 120"
        className="w-[260px] h-[112px] rounded-xl bg-[#072b26]/90 border border-[#2a7d70]/45 p-2"
        aria-label="Al-Jabr tarozisi"
      >
        <path d="M140 24 L140 98 M104 102 L176 102" stroke="#ffd06b" strokeWidth="4" strokeLinecap="round" />
        <polygon points="140,22 132,34 148,34" fill="#ffd06b" />
        <line x1="56" y1="40" x2="224" y2="40" stroke="#dff5ec" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="56" y1="40" x2="38" y2="74" stroke="#a9d8c8" strokeWidth="1.8" />
        <line x1="56" y1="40" x2="74" y2="74" stroke="#a9d8c8" strokeWidth="1.8" />
        <path d="M32 74 Q56 88 80 74 Z" fill="#14b8b1" fillOpacity="0.8" />
        <text x="56" y="69" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">
          x + 5
        </text>
        <line x1="224" y1="40" x2="206" y2="74" stroke="#a9d8c8" strokeWidth="1.8" />
        <line x1="224" y1="40" x2="242" y2="74" stroke="#a9d8c8" strokeWidth="1.8" />
        <path d="M200 74 Q224 88 248 74 Z" fill="#ffd06b" fillOpacity="0.85" />
        <text x="224" y="69" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">
          12
        </text>
      </svg>
    );
  }

  if (kind === "proportion") {
    return (
      <svg
        viewBox="0 0 260 112"
        className="w-[240px] h-[104px] rounded-xl bg-[#072b26]/90 border border-[#2a7d70]/45 p-2"
        aria-label="Proporsiya ko'paytma chizmasi"
      >
        <text x="64" y="34" textAnchor="middle" fill="#ffd06b" fontSize="22" fontWeight="800">
          a
        </text>
        <line x1="40" y1="52" x2="88" y2="52" stroke="#dff5ec" strokeWidth="2.5" />
        <text x="64" y="82" textAnchor="middle" fill="#7fe3ff" fontSize="22" fontWeight="800">
          b
        </text>
        <text x="130" y="58" textAnchor="middle" fill="#dff5ec" fontSize="20" fontWeight="800">
          =
        </text>
        <text x="196" y="34" textAnchor="middle" fill="#7fe3ff" fontSize="22" fontWeight="800">
          c
        </text>
        <line x1="172" y1="52" x2="220" y2="52" stroke="#dff5ec" strokeWidth="2.5" />
        <text x="196" y="82" textAnchor="middle" fill="#ffd06b" fontSize="22" fontWeight="800">
          d
        </text>
        <line x1="80" y1="36" x2="180" y2="74" stroke="#ffd06b" strokeWidth="2" strokeDasharray="5 4" />
        <line x1="80" y1="74" x2="180" y2="36" stroke="#7fe3ff" strokeWidth="2" strokeDasharray="5 4" />
      </svg>
    );
  }

  if (kind === "root") {
    return (
      <svg
        viewBox="0 0 240 120"
        className="w-[220px] h-[110px] rounded-xl bg-[#072b26]/90 border border-[#2a7d70]/45 p-2"
        aria-label="Kvadrat ildiz maydoni"
      >
        <rect x="34" y="18" width="84" height="84" fill="#14b8b1" fillOpacity="0.22" stroke="#ffd06b" strokeWidth="2.5" rx="4" />
        {[1, 2, 3, 4].map((k) => (
          <React.Fragment key={k}>
            <line x1={34 + k * 16.8} y1="18" x2={34 + k * 16.8} y2="102" stroke="#2c7f72" strokeWidth="1" />
            <line x1="34" y1={18 + k * 16.8} x2="118" y2={18 + k * 16.8} stroke="#2c7f72" strokeWidth="1" />
          </React.Fragment>
        ))}
        <text x="76" y="65" textAnchor="middle" fill="#ffd06b" fontSize="18" fontWeight="800">
          25
        </text>
        <text x="14" y="65" textAnchor="middle" fill="#dff5ec" fontSize="13" fontWeight="700">
          5
        </text>
        <text x="76" y="116" textAnchor="middle" fill="#dff5ec" fontSize="13" fontWeight="700">
          5
        </text>
        <text x="172" y="54" textAnchor="middle" fill="#7fe3ff" fontSize="15" fontWeight="800">
          √25 = 5
        </text>
        <text x="172" y="76" textAnchor="middle" fill="#a9d8c8" fontSize="12" fontWeight="600">
          5² = 25
        </text>
      </svg>
    );
  }

  // parabola
  return (
    <svg
      viewBox="0 0 240 132"
      className="w-[228px] h-[126px] rounded-xl bg-[#072b26]/90 border border-[#2a7d70]/45 p-2"
      aria-label="Parabola grafigi y = x kvadrat"
    >
      {[20, 44, 68, 92, 116].map((y) => (
        <line key={y} x1="20" y1={y} x2="220" y2={y} stroke="#195c51" strokeWidth="1" />
      ))}
      {[40, 80, 120, 160, 200].map((x) => (
        <line key={x} x1={x} y1="12" x2={x} y2="120" stroke="#195c51" strokeWidth="1" />
      ))}
      <line x1="20" y1="108" x2="220" y2="108" stroke="#dff5ec" strokeWidth="2" />
      <line x1="120" y1="12" x2="120" y2="122" stroke="#dff5ec" strokeWidth="2" />
      <path d="M56 22 Q120 194 184 22" fill="none" stroke="#ffd06b" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="120" cy="108" r="4" fill="#ff6f86" stroke="#fff" strokeWidth="1.5" />
      <circle cx="152" cy="70" r="4" fill="#7fe3ff" stroke="#fff" strokeWidth="1.5" />
      <circle cx="88" cy="70" r="4" fill="#7fe3ff" stroke="#fff" strokeWidth="1.5" />
      <text x="160" y="68" fill="#7fe3ff" fontSize="11" fontWeight="700">
        (2, 4)
      </text>
      <text x="128" y="24" fill="#ffd06b" fontSize="12" fontWeight="800">
        y = x²
      </text>
    </svg>
  );
};
