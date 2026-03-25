import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { UserService } from '../services/user';
import { UserModel } from '../../../core/models/user.model';
import { lastValueFrom } from 'rxjs';

// 1. Definimos o que a nossa "Caixa" (Store) vai guardar
export interface UsersState {
  items: UserModel[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  search: string;
  role: string | null;
}

// 2. Estado inicial
const initialState: UsersState = {
  items: [],
  loading: false,
  error: null,
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0,
  search: '',
  role: null,
};

export const UsersStore = signalStore(
  { providedIn: 'root' }, // Ela é única para toda a funcionalidade de users

  // Adicionamos o estado inicial
  withState(initialState),

  // Definimos os MÉTODOS (As ações que a Store pode fazer)
  withMethods((store, userService = inject(UserService)) => ({
    
    // Carrega usuários com paginação, busca e filtro
    async loadAll(overrides?: { page?: number; pageSize?: number; search?: string; role?: string | null }) {
      const page = overrides?.page ?? store.page();
      const pageSize = overrides?.pageSize ?? store.pageSize();
      const search = overrides?.search !== undefined ? overrides.search : store.search();
      const role = overrides?.role !== undefined ? overrides.role : store.role();

      patchState(store, { loading: true, error: null });

      try {
        const result = await lastValueFrom(userService.getAll({ page, pageSize, search, role: role ?? undefined }));
        const raw = result as any;
        const rawItems = raw.items ?? raw.Items ?? [];
        const totalCount = raw.totalCount ?? raw.TotalCount ?? 0;
        const totalPages = raw.totalPages ?? raw.TotalPages ?? (pageSize > 0 ? Math.ceil(totalCount / pageSize) : 0);

        const users: UserModel[] = (Array.isArray(rawItems) ? rawItems : []).map((u: any) => ({
          id: u.id ?? u.Id ?? '',
          name: u.name ?? u.Name ?? '',
          email: u.email ?? u.Email ?? '',
          role: u.role ?? u.Role ?? undefined,
          photo: u.photo ?? u.Photo,
          createdAt: u.createdAt ?? u.CreatedAt,
        }));

        patchState(store, {
          items: users,
          totalCount,
          totalPages,
          page,
          pageSize,
          search,
          role,
          loading: false,
        });
      } catch (err) {
        patchState(store, { error: 'Não foi possível carregar os usuários', loading: false });
      }
    },

    // Método para apagar um utilizador
    async deleteUser(id: string) {
      try {
        await lastValueFrom(userService.delete(id));
        
        // Removemos o utilizador da lista local sem precisar recarregar tudo
        const updatedItems = store.items().filter(u => u.id !== id);
        patchState(store, { items: updatedItems });
      } catch (err) {
        patchState(store, { error: 'Erro ao eliminar utilizador' });
      }
    },

    async saveUser(userData: Partial<UserModel>) {
      patchState(store, { loading: true });
      try {
        if (userData.id) {
          // Se tem ID, é Edição
          await lastValueFrom(userService.update(userData.id, userData));
        } else {
          // Se não tem ID, é Criação
          await lastValueFrom(userService.create(userData));
        }
        // Após salvar com sucesso, recarregamos a lista
        await this.loadAll(); 
      } catch (err) {
        patchState(store, { error: 'Erro ao salvar usuário', loading: false });
      }
    }

  }))
);