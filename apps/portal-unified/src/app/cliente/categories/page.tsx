import { redirect } from "next/navigation";

// El catálogo vive en la portada: los cinco oficios de lanzamiento.
export default function CategoriesPage() {
  redirect("/cliente#oficios");
}
