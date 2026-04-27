import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService); // Injetamos o serviço
  const router = inject(Router);           // Injetamos o roteador

  if (authService.isLoggedIn()) {
    return true; // ✅ Sessão ativa, permite o acesso
  } else {
    // 🚫 Sem sessão, redireciona para o login
    router.navigate(['/']);
    return false;
  }
};