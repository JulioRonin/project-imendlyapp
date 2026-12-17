// Todo el portal de clientes vive dentro de .maison: ahí se redefinen los
// tokens de color y las esquinas (ver "UI v4" en globals.css), de modo que
// las pantallas internas compartan el aspecto de la portada.
export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  return <div className="maison flex-1">{children}</div>;
}
