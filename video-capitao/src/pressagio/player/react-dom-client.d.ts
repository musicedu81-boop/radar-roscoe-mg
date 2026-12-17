// Tipos mínimos de react-dom/client para a página do player (o projeto não instala @types/react-dom)
declare module "react-dom/client" {
  import type { ReactNode } from "react";
  export function createRoot(container: Element): { render(children: ReactNode): void; unmount(): void };
}
