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
  const flameId = `${uid}-flame`;
  const wingId = `${uid}-wing`;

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
          <linearGradient id={flameId} x1="8" y1="8" x2="34" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6A00" />
            <stop offset="55%" stopColor="#FF3B1D" />
            <stop offset="100%" stopColor="#FF1A6C" />
          </linearGradient>
          <linearGradient id={wingId} x1="28" y1="10" x2="40" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1A6C" />
            <stop offset="100%" stopColor="#FF3B1D" />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="13"
          fill={variante === "dark" ? "#15151B" : "#0A0A0D"}
          stroke="#FF3B1D"
          strokeOpacity={variante === "dark" ? "0.5" : "0.3"}
          strokeWidth="1.25"
        />
        <path
          d="M11 11H19.5V25.5C19.5 28.4 21.5 30.2 24.2 30.2C26.9 30.2 28.8 28.4 28.8 25.5V21.5L37 16.5V25.8C37 33.4 31.4 38.5 24 38.5C16.6 38.5 11 33.4 11 25.8V11Z"
          fill={`url(#${flameId})`}
        />
        <path d="M28.8 11H37V15L28.8 20V11Z" fill={`url(#${wingId})`} />
        <path d="M24 9.5L27.4 14.2L24 18.9L20.6 14.2L24 9.5Z" fill="#C6FF00" />
      </svg>

      {mostrarTexto ? (
        <span className="leading-tight">
          <span
            className={`block text-[15px] font-black tracking-tight ${
              variante === "dark" ? "text-white" : "text-[#0a0a0d]"
            }`}
          >
            Unifique
            <span className={variante === "dark" ? "text-[#c6ff00]" : "text-[#ff3b1d]"}>.</span>
          </span>
          {subtitulo ? (
            <span
              className={`block text-[9.5px] font-bold tracking-widest ${
                variante === "dark" ? "text-zinc-500" : "text-zinc-500"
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
