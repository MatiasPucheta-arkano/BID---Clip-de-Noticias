# Convenciones del proyecto BID

Arquitectura por capas. Dependencias permitidas (solo hacia la derecha):

`pages → hooks → services → api → generated`

- `src/api/`: única capa que conoce Dataverse y `@/generated`. Contiene `client/`, `mappers/` y `repositories/`.
- `src/models/`: tipos de dominio puros (sin imports de `api` ni de React).
- `src/schemas/`: valores por defecto y validaciones de formularios.
- `src/services/`: reglas de negocio (límites, versionado, filtros por país). Los repositorios solo hacen CRUD.
- `src/hooks/`: `useAbm` (flujo ABM genérico) y `useAsyncList`.
- `src/components/`: `common/`, `abm/` (FormModal, RowActions, ConfirmDelete), y una carpeta por dominio.
- `src/pages/`: solo orquestan; sin lógica de negocio ni acceso a Dataverse.

Reglas:
- Usar siempre el alias `@/`, nunca imports relativos entre capas.
- No tocar `src/generated/`.
- Todo ABM nuevo sigue la skill `abm-feature` (`.github/skills/abm-feature/SKILL.md`).
- Los componentes no importan de `@/api`; las páginas usan repos solo a través de hooks/services.
- Comentar solo lo que necesite aclaración. Verificar con `npx tsc --noEmit` y `npm run build`.
