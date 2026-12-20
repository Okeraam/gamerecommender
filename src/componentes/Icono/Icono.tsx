import { ChevronLeft, ChevronRight, CircleAlert, Info, Languages, LogOut, Pause, Play, RefreshCw, Search, Trash2, X } from "lucide-react";

const ICONOS = {
  buscar: Search,
  anterior: ChevronLeft,
  siguiente: ChevronRight,
  cerrar: X,
  actualizar: RefreshCw,
  borrar: Trash2,
  informar: Info,
  error: CircleAlert,
  salir: LogOut,
  idioma: Languages,
  pausar: Pause,
  reanudar: Play,
};

export type NombreDeIcono = keyof typeof ICONOS;

/** Siempre decorativo: quien lo usa pone el texto o el nombre del botón. */
export function Icono({ nombre }: { nombre: NombreDeIcono }) {
  const Dibujo = ICONOS[nombre];
  return <Dibujo size={20} strokeWidth={1.5} aria-hidden="true" style={{ flex: "none" }} />;
}
