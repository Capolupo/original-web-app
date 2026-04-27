import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms'; // 👈 Importante para Standalone
import { EmpresaService } from '../../services/empresa.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@Component({
  selector: 'app-empresa-seletor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule
  ], 
  templateUrl: './empresa-seletor.html',
  styleUrl: './empresa-seletor.css'
})
export class EmpresaSeletor implements OnInit {
  
  // ⌨️ Controle do campo de texto
  buscaControl = new FormControl('');
  
  // 📋 Lista que guardará os resultados do banco
  empresas: any[] = [];

  constructor(private empresaService: EmpresaService) {}

  
  ngOnInit(): void {
    this.buscaControl.valueChanges.pipe(
      debounceTime(300),           // ⏳ Espera 300ms de silêncio no teclado
      distinctUntilChanged(),      // 🔂 Só avança se o texto for diferente do anterior
      switchMap(valor => {
        // 🛑 Se o campo estiver vazio, nem vai ao banco
        if (!valor || valor.length < 2) return [[]]; 
        
        // 🚀 Cancela buscas anteriores e inicia a nova
        return this.empresaService.buscar(valor);
      })
    ).subscribe({
      next: (dados) => {
        this.empresas = dados;     // 📋 Atualiza nossa lista na tela
        console.log('Resultados:', dados);
      },
      error: (err) => console.error('Erro na busca:', err)
    });
  }

  // Substitua a função selecionar por esta:
aoSelecionar(event: any) {
  // O Material encapsula o valor dentro de event.option.value
  const empresa = event.option.value;

  // Atualiza o texto do input com a Razão Social
  this.buscaControl.setValue(empresa.RAZAO, { emitEvent: false });

  // Agora que a empresa foi escolhida, limpamos a lista interna
  this.empresas = [];

  console.log('ID da empresa selecionada para o banco:', empresa.COD_EMPRESA);
}
}

