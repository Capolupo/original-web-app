import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { resolveApiBaseUrl } from '../../environments/resolve-api-base';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${resolveApiBaseUrl(environment.apiBaseUrl)}/login`;

  constructor(private http: HttpClient) { }

  login(nome: string, senha: string): Observable<any> {
    return this.http.post<any>(this.apiUrl, { nome, senha }).pipe(
      tap(res => {
        // Se o login der certo, salvamos o nome na sessão do navegador 💾
        if (res && res.usuario) {
          sessionStorage.setItem('usuario_logado', res.usuario);
        }
      })
    );
  }

  // Método para limpar a sessão ao sair
  logout() {
    sessionStorage.removeItem('usuario_logado');
  }

  // Verifica se existe alguém logado
  isLoggedIn(): boolean {
    return !!sessionStorage.getItem('usuario_logado');
  }
}