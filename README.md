# Frontend JPP

Aplicación web con Next.js para registro, login y gestión de productos (CRUD), conectada a la API del repositorio `backend-jpp`.

**Autor:** José Pop

## Tecnologías

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

## Funcionalidades

- Registro e inicio de sesión
- Dashboard protegido: redirige al login si no hay sesión
- CRUD de productos: crear, listar, editar y eliminar
- Cierre de sesión

## Requisitos

- Node.js 20 o superior
- pnpm
- El backend corriendo en `http://localhost:3001`

## Instalación y ejecución

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:3000`.

## Configuración opcional

Si el backend corre en otra dirección, crea un archivo `.env.local` con:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Estructura

- `src/lib/api.ts`: cliente de la API y manejo del token
- `src/components/AuthForm.tsx`: formulario de login y registro
- `src/app/login` y `src/app/register`: pantallas de acceso
- `src/app/dashboard`: dashboard con el CRUD de productos