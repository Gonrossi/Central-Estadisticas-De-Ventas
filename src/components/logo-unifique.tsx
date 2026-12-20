import { useId } from "react";

interface Props {
  tamano?: number;
  variante?: "dark" | "light";
  mostrarTexto?: boolean;
  subtitulo?: string;
}

export function LogoUnifique({
  tamano = 34,
  variante = "dark",
  mostrarTexto = true,
  subtitulo,
}: Props) {
  const uid = useId();
  const bgId = `${uid}-bg`;
  const uId = `${uid}-u`;
  const rId = `${uid}-r`;

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={tamano}
        height={tamano}
        viewBox="0 0 40 40"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={variante === "dark" ? "#1E294F" : "#131B36"} />
            <stop offset="100%" stopColor="#090D1A" />
          </linearGradient>
          <linearGradient id={uId} x1="9" y1="10" x2="31" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={variante === "dark" ? "#818CF8" : "#6366F1"} />
            <stop offset="52%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id={rId} x1="29" y1="10" x2="29" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          rx="10.5"
          fill={`url(#${bgId})`}
          stroke="#4F46E5"
          strokeOpacity={variante === "dark" ? "0.5" : "0.35"}
          strokeWidth="1.5"
        />
        <path
          d="M11 11.5V21.5C11 26.4706 15.0294 30.5 20 30.5C24.9706 30.5 29 26.4706 29 21.5V16.5"
          stroke={`url(#${uId})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M29 11.5V17.5"
          stroke={`url(#${rId})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="20" cy="14" r="3" fill="#F5B800" />
      </svg>

      {mostrarTexto ? (
        <span className="leading-tight">
          <span
            className={`block text-sm font-bold tracking-tight ${
              variante === "dark" ? "text-white" : "text-slate-950"
            }`}
          >
            Unifique
          </span>
          {subtitulo ? (
            <span
              className={`block text-[10px] font-semibold tracking-wider ${
                variante === "dark" ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {subtitulo}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
