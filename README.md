# Taskit

App web de organización académica: minimalista, con áreas (materias, proyectos…), tareas, calendario y tema día/noche. Cada persona entra con su cuenta y ve solo lo suyo.

**Stack (gratis):** React + Vite + Tailwind · Supabase (base de datos + login) · Vercel (hosting).

## Puesta en marcha

1. **Supabase**: crea un proyecto en [supabase.com](https://supabase.com).
   - En *SQL Editor*, pega y ejecuta `supabase/schema.sql`.
   - En *Authentication > URL Configuration*, pon tu link de Vercel (y `http://localhost:5173` para desarrollo) como Site URL / Redirect URLs.
   - (Opcional) En *Authentication > Providers*, activa Google para "Entrar con Google".
2. **Variables**: copia `.env.example` como `.env.local` y pega la URL y la clave *anon* de *Project Settings > API*.
3. **Local**: `npm install` y `npm run dev`.
4. **Vercel**: importa este repo en [vercel.com](https://vercel.com), agrega las mismas dos variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, y despliega. Comparte el link con tus amigos.

## Estructura

- `supabase/schema.sql`: tablas `areas` y `tasks` con reglas para que cada usuario vea solo sus datos.
- `src/components/Workspace.tsx`: vista principal (áreas, saludo, *open chart*, día/noche, *open calendar*).
- `src/components/Calendar.tsx`: calendario mensual con las tareas por fecha.
- `src/lib/data.ts`: lecturas y escrituras a Supabase.
