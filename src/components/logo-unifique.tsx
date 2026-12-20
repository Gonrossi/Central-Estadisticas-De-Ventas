import { useId } from "react";

interface Props {
  tamano?: number;
  variante?: "dark" | "light";
  mostrarTexto?: boolean;
  subtitulo?: string;
}

export function LogoUnifique({
  tamano = 36,
  variante = "dark",
  mostrarTexto = true,
  subtitulo,
}: Props) {
  const uid = useId();
  const violetId = `${uid}-violet`;
  const mintId = `${uid}-mint`;

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={tamano}
        height={tamano}
        viewBox="0 0 48 48"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={violetId} x1="10" y1="8" x2="34" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id={mintId} x1="28" y1="10" x2="38" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E5A0" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="13"
          fill={variante === "dark" ? "#161226" : "#0B0914"}
          stroke="#8B5CF6"
          strokeOpacity={variante === "dark" ? "0.55" : "0.35"}
          strokeWidth="1.25"
        />
        <path
          d="M11 11H19.5V25.5C19.5 28.4 21.5 30.2 24.2 30.2C26.9 30.2 28.8 28.4 28.8 25.5V21.5L37 16.5V25.8C37 33.4 31.4 38.5 24 38.5C16.6 38.5 11 33.4 11 25.8V11Z"
          fill={`url(#${violetId})`}
        />
        <path d="M28.8 11H37V15L28.8 20V11Z" fill={`url(#${mintId})`} />
        <path d="M24 9.5L27.4 14.2L24 18.9L20.6 14.2L24 9.5Z" fill="#FFB800" />
      </svg>

      {mostrarTexto ? (
        <span className="leading-tight">
          <span
            className={`block text-[15px] font-black tracking-tight ${
              variante === "dark" ? "text-white" : "text-[#0b0914]"
            }`}
          >
            Unifique
            <span className={variante === "dark" ? "text-[#00e5a0]" : "text-[#7c3aed]"}>.</span>
          </span>
          {subtitulo ? (
            <span className="block text-[9.5px] font-bold tracking-widest text-[#8e86a8]">
              {subtitulo}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
