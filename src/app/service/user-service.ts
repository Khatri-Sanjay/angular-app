import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, catchError, Observable, of} from 'rxjs';
import {User} from '../model/user';

@Injectable({providedIn: 'root'})
export class UserService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/users';

  users$ = new BehaviorSubject<User[]>([]);
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string>('');

  http = inject(HttpClient);

  fetchUsers() {
    this.loading$.next(true);
    this.error$.next('');
    this.http.get<User[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching users:', error);
        this.error$.next('Failed to load users');
        this.loading$.next(false);
        return of([]);
      })
    ).subscribe(users => {
      this.users$.next(users);
      this.loading$.next(false);
    });
  }

  getUser(id: number) {
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(null))
    );
  }

  /* This API does not save data permanently. It shows the created item temporarily, but the data won't persist. */
  addUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }
}
