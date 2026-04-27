import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { Home } from './components/home/home';
import { HomeDashboard } from './components/home/home-dashboard/home-dashboard';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '',     component: LoginComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'home',
    component: Home,
    canActivate: [authGuard],
    children: [
      { path: '',         component: HomeDashboard },
      {
        path: 'empresas',
        loadComponent: () =>
          import('./components/empresas/lista-empresas/lista-empresas').then(m => m.ListaEmpresas),
      },
      {
        path: 'empresas/:id',
        loadComponent: () =>
          import('./components/empresas/empresa-detalhe/empresa-detalhe').then(m => m.EmpresaDetalhe),
      },
    ]
  }
];
