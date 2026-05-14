import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';

export const routes: Routes = [
	{
		path: '',
		component: AuthLayoutComponent,
		canActivate: [guestGuard],
		children: [
			{
				path: '',
				pathMatch: 'full',
				redirectTo: 'login'
			},
			{
				path: 'login',
				loadComponent: () =>
					import('./features/auth/pages/login-page/login-page.component').then((m) => m.LoginPageComponent)
			}
		]
	},
	{
		path: 'dashboard',
		component: DashboardLayoutComponent,
		canActivate: [authGuard],
		children: [
			{
				path: '',
				pathMatch: 'full',
				redirectTo: 'users'
			},
			{
				path: 'users',
				loadChildren: () => import('./features/users/users.routes').then((m) => m.USERS_ROUTES)
			}
		]
	},
	{
		path: '**',
		redirectTo: ''
	}
];
