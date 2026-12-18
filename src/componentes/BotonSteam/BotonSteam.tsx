import Image from "next/image";
import estilos from "./BotonSteam.module.css";

export function BotonSteam({ href }: { href: string }) {
  return (
    // Un enlace normal: con el de Next.js, la página podría pedir la entrada por adelantado.
    <a href={href} className={estilos.enlace}>
      <Image
        src="/steam-entrar.png"
        alt="Entrar con Steam. Este sitio no está asociado con Valve Corp."
        width={180}
        height={35}
        className={estilos.imagen}
        loading="eager"
        unoptimized
      />
    </a>
  );
}
