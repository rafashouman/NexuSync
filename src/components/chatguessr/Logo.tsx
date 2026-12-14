import s from "./chatguessr.module.css";

type LogoProps = {
  variant?: "dark" | "light";
  className?: string;
};

/**
 * Marca oficial do ChatGuessr conforme o Moodboard:
 * chapéu fedora vermelho + moldura branca/preta + faixa/balão vermelho,
 * acompanhado de "Chat" (branco/preto) + "Guessr" (vermelho carmim).
 */
export default function ChatGuessrLogo({ variant = "dark", className }: LogoProps) {
  const archColor = variant === "dark" ? "#f2f2ef" : "#121214";
  const red = "#c80910";

  return (
    <span className={`${s.brandLogo} ${className ?? ""}`} data-variant={variant}>
      <svg
        className={s.brandIcon}
        viewBox="14 13 74 73"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Copa inclinada do fedora */}
        <polygon points="33,15 71,24 73,33 50,28 27,34" fill={red} />
        {/* Aba angular do chapéu */}
        <polygon points="15,40 50,31 81,38 85,41 68,40 50,36 18,44" fill={red} />
        {/* Silhueta / caixa de chat central */}
        <polygon
          points="28,46 50,39 74,46 75,55 66,56 65,49 50,43 34,49 33,60 36,61 31,64 27,63"
          fill={archColor}
        />
        {/* Lenço / cauda de balão de chat */}
        <polygon
          points="20,70 37,62 41,70 45,68 42,59 84,56 80,64 86,73 61,71 31,84 39,73 29,77"
          fill={red}
        />
      </svg>
      <span className={s.brandWord}>
        <span className={s.brandChat}>Chat</span>
        <span className={s.brandGuessr}>Guessr</span>
      </span>
    </span>
  );
}
