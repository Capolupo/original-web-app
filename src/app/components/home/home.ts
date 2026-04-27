import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router'; // 👈 Importe RouterLink e RouterOutlet
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

// 🛠️ Módulos do Material para o Layout
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, // 👈 Importante para as sub-rotas
    RouterLink,   // 👈 Para os links do menu
    MatSidenavModule, 
    MatToolbarModule, 
    MatListModule, 
    MatIconModule,
    MatButtonModule,
    MatMenuModule
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  nomeCooperativa = '0059 Original Sistemas LTDA.'; // Baseado na image_4.png
  usuarioLogado = 'TESTE_WEB'; // Poderíamos pegar dinamicamente

  // Lista de menus (pescada da image_4.png)
  menus = [
    { label: 'Home', icon: 'home', link: '/home' },
    { label: 'Empresas', icon: 'business', link: '/home/empresas' },
    { label: 'Veículos', icon: 'directions_car', link: '/home/veiculos' },
    { label: 'Funcionários', icon: 'people', link: '/home/funcionarios' },
    { label: 'Financeiro', icon: 'attach_money', link: '/home/financeiro' },
  ];

  constructor(private authService: AuthService, private router: Router) {}

  sair() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}