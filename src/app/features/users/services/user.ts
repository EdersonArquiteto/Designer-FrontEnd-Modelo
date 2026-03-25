import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserModel } from '../../../core/models/user.model';

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private readonly API = '/users'; 

  getAll(params: { page?: number; pageSize?: number; search?: string; role?: string } = {}): Observable<PagedResult<UserModel>> {
    const { page = 1, pageSize = 10, search, role } = params;
    const httpParams: Record<string, string | number> = { page, pageSize };
    if (search?.trim()) httpParams['search'] = search.trim();
    if (role) httpParams['role'] = role;
    return this.http.get<PagedResult<UserModel>>(this.API, { params: httpParams });
  }

  getById(id: string): Observable<UserModel> {
    return this.http.get<UserModel>(`${this.API}/${id}`);
  }

  create(user: Partial<UserModel>): Observable<UserModel> {
    return this.http.post<UserModel>(this.API, user);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
  // ... dentro da classe UserService
  update(id: string, user: Partial<UserModel>): Observable<UserModel> {
    return this.http.put<UserModel>(`${this.API}/${id}`, user);
  }
}
