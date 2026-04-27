import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule, MatSort, Sort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { EmpresaService, Empresa } from '../../../services/empresa.service';

const MIN_CARACTERES_PESQUISA = 2;

@Component({
  selector: 'app-lista-empresas',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './lista-empresas.html',
  styleUrl: './lista-empresas.css',
})
export class ListaEmpresas implements OnInit {
  colunas = ['COD_EMPRESA', 'RAZAO', 'FANTASIA', 'acoes'];
  empresas: Empresa[] = [];
  total = 0;
  carregando = false;

  pageIndex = 0;
  pageSize = 10;
  sortField = 'RAZAO';
  sortDir: 'asc' | 'desc' = 'asc';

  searchControl = new FormControl('');

  /** Nunca dispara carga automática no init — evita COUNT + full scan em bases grandes. */
  readonly minCaracteres = MIN_CARACTERES_PESQUISA;

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  get infoRegistros(): string {
    if (this.nuncaCarregou) {
      return 'Use a busca (2+ caracteres) ou clique em Exibir listagem';
    }
    if (this.carregando) return 'Carregando…';
    if (this.total === 0) return 'Nenhum registro encontrado';
    const de = this.pageIndex * this.pageSize + 1;
    const ate = Math.min((this.pageIndex + 1) * this.pageSize, this.total);
    return `Mostrando de ${de} a ${ate} de ${this.total} registros`;
  }

  get nuncaCarregou(): boolean {
    return !this.carregando && this.total === 0 && this.empresas.length === 0 && (this.ultimaBusca == null);
  }

  get listagemAtiva(): boolean {
    return this.ultimaBusca != null;
  }

  private ultimaBusca: { search: string } | null = null;

  constructor(
    private service: EmpresaService,
    private router:  Router,
    private snack:   MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(350),
      map(v => (v ?? '').trim()),
      distinctUntilChanged()
    ).subscribe(s => {
      if (s.length === 0) {
        this.empresas = [];
        this.total = 0;
        this.pageIndex = 0;
        this.ultimaBusca = null;
        return;
      }
      if (s.length < MIN_CARACTERES_PESQUISA) {
        return;
      }
      this.pageIndex = 0;
      this.executarBusca();
    });
  }

  private executarBusca(): void {
    const search = (this.searchControl.value ?? '').trim();
    this.buscarComCriterio(
      search.length >= MIN_CARACTERES_PESQUISA ? search : ''
    );
  }

  /** Primeira página com critério vazio (pode ser pesado: COUNT + leitura). Use a busca para filtrar antes. */
  exibirListagem(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.pageIndex = 0;
    this.buscarComCriterio('');
  }

  private buscarComCriterio(search: string): void {
    this.carregando = true;
    this.service.listar({
      page:      this.pageIndex + 1,
      pageSize:  this.pageSize,
      search,
      sortField: this.sortField,
      sortDir:   this.sortDir,
    }).subscribe({
      next: (res) => {
        this.empresas   = res.data;
        this.total      = res.total;
        this.carregando = false;
        this.ultimaBusca = { search };
      },
      error: (err) => {
        this.carregando = false;
        console.error('Erro ao carregar empresas:', err);
        this.snack.open('Erro ao conectar com o servidor. Verifique se o backend está rodando.', 'Fechar', { duration: 5000 });
      }
    });
  }

  onSort(sort: Sort): void {
    if (this.ultimaBusca == null) return;
    this.sortField = sort.active;
    this.sortDir   = (sort.direction || 'asc') as 'asc' | 'desc';
    this.pageIndex = 0;
    this.buscarComCriterio(this.ultimaBusca.search);
  }

  onPage(event: PageEvent): void {
    if (this.ultimaBusca == null) return;
    this.pageIndex = event.pageIndex;
    this.pageSize  = event.pageSize;
    this.buscarComCriterio(this.ultimaBusca.search);
  }

  abrir(empresa: Empresa, ev?: Event): void {
    if (ev) { ev.stopPropagation(); }
    this.router.navigate(
      ['/home/empresas', empresa.COD_EMPRESA],
      { state: { prefill: { RAZAO: empresa.RAZAO, FANTASIA: empresa.FANTASIA } } }
    );
  }

  novo(): void {
    this.router.navigate(['/home/empresas/novo']);
  }
}
