import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { countriesRepo, groupsRepo, membersRepo, usersRepo } from '@/api';
import { usePersistentState } from '@/hooks';
import { usersService } from '@/services';
import type { ApplicationUser, Country, Group, Role } from '@/models';

interface AppState {
  // Rol efectivo: el del usuario activo, o Admin si todavía no hay usuario seleccionado.
  role: Role;
  users: ApplicationUser[];
  currentUser: ApplicationUser | null;
  setCurrentUserId: (id: string) => void;
  refreshUsers: () => void;
  countries: Country[];
  country: Country | null;
  setCountryId: (id: string) => void;
  refreshCountries: () => void;
  // Grupos del usuario en el país y el grupo elegido, compartido entre Reporte del día e Histórico.
  groups: Group[];
  groupId: string;
  setGroupId: (id: string) => void;
  groupsError: string | null;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [allUsers, setAllUsers] = useState<ApplicationUser[]>([]);
  const [users, setUsers] = useState<ApplicationUser[]>([]);
  // TODO: tomar el usuario de Entra ID (coincidencia por EntraObjectId / correo) en lugar de elegirlo a mano.
  const [userId, setUserId] = usePersistentState('userId', '');
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryId, setCountryId] = usePersistentState('countryId', '');
  const [cTick, setCTick] = useState(0);
  const [uTick, setUTick] = useState(0);

  useEffect(() => {
    countriesRepo.list().then((list) => {
      setCountries(list);
      setCountryId((cur) => (list.some((c) => c.id === cur) ? cur : list.find((c) => c.isActive)?.id ?? list[0]?.id ?? ''));
    });
  }, [cTick]);

  useEffect(() => {
    usersRepo.list().then((list) => setAllUsers(list.filter((u) => u.isActive)));
  }, [uTick]);

  // Cada país actúa como un espacio propio: solo se listan sus integrantes y los Admin.
  useEffect(() => {
    if (!countryId) return;
    usersService.listByCountry(countryId).then((list) => setUsers(list.filter((u) => u.isActive)));
  }, [countryId, uTick]);

  // Sin la opción "sin usuario": si el guardado no pertenece al país, se elige el primer Admin (o el primer usuario).
  useEffect(() => {
    if (users.length === 0 || users.some((u) => u.id === userId)) return;
    setUserId((users.find((u) => u.role === 'Admin') ?? users[0]).id);
  }, [users, userId, setUserId]);

  const currentUser = allUsers.find((u) => u.id === userId) ?? null;
  const country = countries.find((c) => c.id === countryId) ?? null;
  const role: Role = currentUser?.role ?? 'Admin';

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupId, setGroupId] = usePersistentState('groupId', '');
  const [groupsError, setGroupsError] = useState<string | null>(null);

  // Grupos del usuario en el país; el Admin sin membresías ve todos los del país.
  useEffect(() => {
    if (!countryId) return;
    let alive = true;
    (async () => {
      try {
        const all = (await groupsRepo.list(countryId)).filter((g) => g.isActive);
        let mine = all;
        if (currentUser) {
          const memberOf = new Set((await membersRepo.listByUser(currentUser.id)).map((m) => m.groupId));
          mine = all.filter((g) => memberOf.has(g.id));
        }
        if (role === 'Admin' && mine.length === 0) mine = all;
        if (!alive) return;
        setGroups(mine);
        setGroupId((cur) => (mine.some((g) => g.id === cur) ? cur : mine[0]?.id ?? ''));
        setGroupsError(null);
      } catch (e) {
        if (alive) setGroupsError(e instanceof Error ? e.message : 'Error inesperado.');
      }
    })();
    return () => { alive = false; };
  }, [countryId, currentUser, role]);
  return (
    <Ctx.Provider
      value={{
        role,
        users,
        groups,
        groupId,
        setGroupId,
        groupsError,
        currentUser,
        setCurrentUserId: setUserId,
        refreshUsers: () => setUTick((t) => t + 1),
        countries,
        country,
        setCountryId,
        refreshCountries: () => setCTick((t) => t + 1),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp fuera de AppProvider');
  return v;
}
