/** El dibujo del icono de la página: tres portadas, de gris a blanco. Siempre va junto al nombre. */
export function Logo() {
  return (
    <svg viewBox="5 10.5 22 11" width="28" height="14" aria-hidden="true" style={{ flex: "none" }}>
      <rect x="5" y="10.5" width="6" height="11" rx="1.5" fill="#5c5c5c" />
      <rect x="13" y="10.5" width="6" height="11" rx="1.5" fill="#a0a0a0" />
      <rect x="21" y="10.5" width="6" height="11" rx="1.5" fill="#fff" />
    </svg>
  );
}
