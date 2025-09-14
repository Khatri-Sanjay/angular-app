import {Routes} from '@angular/router';
import {UserDetail} from './features/user/user-detail/user-detail';
import {Dashboard} from './features/dashboard/dashboard';
import {UserList} from './features/user/user-list';

export const routes: Routes = [
  {path: '', component: Dashboard},
  {path: 'user-list', component: UserList},
  {path: 'user/:id', component: UserDetail},
  {path: '**', redirectTo: ''}
];
