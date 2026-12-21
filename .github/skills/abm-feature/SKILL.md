---
name: abm-feature
description: Agregar una nueva entidad o ABM (alta, baja, modificación, listado) al proyecto BID respetando la arquitectura por capas (api, models, schemas, services, hooks, components, pages). Usar al crear una tabla Dataverse nueva, una pantalla CRUD o un campo nuevo.
---

# Agregar un ABM nuevo

Seguir este orden. Cada paso es un archivo; no saltear capas.

1. **Generated**: si hay tabla nueva en Dataverse, agregarla con el CLI de Power Apps (`pac code add-data-source`). No editar `src/generated/` a mano.
2. **Model** — `src/models/<entidad>.ts`: interfaz del dominio con `id: string` e `isActive`. Exportar en `src/models/index.ts`. Usar `NewEntity<T>` para altas.
3. **Opciones** (si hay choice/optionset) — `src/api/client/options.ts`: agregar la lista. El valor Dataverse es `100000000 + índice`, **no reordenar** listas existentes.
4. **Mapper** — `src/api/mappers/<entidad>.mapper.ts`: `toX(row)` (Dataverse → modelo) y `toRow(input)` (modelo → Dataverse) usando `opt`, `fromOpt`, `bind` de `api/client/dataverse.ts`.
5. **Repositorio** — `src/api/repositories/<entidad>.repository.ts`: `list`, `create`, `update`, `remove` (CRUD puro, sin reglas). Exportar `<entidad>Repo` en `src/api/index.ts`. Filtrar en servidor (por país) en vez de traer todo.
6. **Schema** — `src/schemas/<entidad>.schema.ts`: `empty<Entidad>`, tipo del formulario y `is<Entidad>Valid`. Exportar en `src/schemas/index.ts`.
7. **Service** (solo si hay regla de negocio) — `src/services/<entidad>.service.ts`. Exportar en `src/services/index.ts`.
8. **Página** — `src/pages/<Entidad>Page.tsx`. Copiar el patrón de `CountriesPage`/`UsersPage`:
   - `useAsyncList` para cargar, `useAbm({ empty, toForm, setError, onChanged })` para el flujo.
   - UI con `PageHeader`, `FormModal`, `RowActions`, `ConfirmDelete`, `ErrorBanner` de `@/components`.
   - Sin llamadas a Dataverse ni reglas de negocio dentro de la página.
9. **Navegación** — registrar en `App.tsx` (`PageKey` y `MAIN_NAV`/`CONFIG_NAV`).
10. Si la página crece (>150 líneas) o tiene pestañas, extraer a `src/components/<dominio>/`.

## Agregar solo un campo
Tocar en orden: model → opciones (si aplica) → mapper → schema → formulario de la página.

## Checklist final
- [ ] Imports con `@/`; ningún componente/página importa de `@/generated`.
- [ ] Repos sin lógica de negocio; reglas en `services/`.
- [ ] Validación y valores por defecto en `schemas/`.
- [ ] `npx tsc --noEmit` y `npm run build` sin errores.
