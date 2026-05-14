import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/users-page/users-page.component').then((m) => m.UsersPageComponent),
    children: [
      {
        path: ':id',
        loadComponent: () =>
          import('./components/user-details-drawer/user-details-drawer.component').then(
            (m) => m.UserDetailsDrawerComponent
          )
      }
    ]
  }
];
