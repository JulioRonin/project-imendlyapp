import { redirect } from 'next/navigation';

// La configuración del profesional vive en su perfil.
export default function ConfiguracionPage() {
  redirect('/proveedor/perfil');
}
