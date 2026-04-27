import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { EmpresaService } from '../../../services/empresa.service';

@Component({
  selector: 'app-empresa-detalhe',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressBarModule,
  ],
  templateUrl: './empresa-detalhe.html',
  styleUrl: './empresa-detalhe.css',
})
export class EmpresaDetalhe implements OnInit, OnDestroy {
  private destroy$   = new Subject<void>();
  private idCarregado: number | null = null;

  form!: FormGroup;
  carregando = false;
  /** Preenchimento vindo do grid: mostra a tela já com Razão/Fantasia enquanto o restante é carregado. */
  sincronizando = false;
  carregandoSugestaoCodigo = false;
  salvando   = false;
  excluindo  = false;
  isNovo     = false;
  id!: number;
  private prefill: { RAZAO?: string; FANTASIA?: string } | null = null;

  get titulo(): string {
    return this.isNovo ? 'Nova Empresa' : `Empresa #${this.id}`;
  }

  constructor(
    private route:   ActivatedRoute,
    private router:  Router,
    private fb:      FormBuilder,
    private service: EmpresaService,
    private snack:   MatSnackBar,
  ) {
    const st = this.router.getCurrentNavigation()?.extras
      ?.state as { prefill?: { RAZAO?: string; FANTASIA?: string } } | undefined;
    this.prefill = st?.prefill ?? null;
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      COD_EMPRESA:      [null as number | null, [Validators.required, Validators.min(1)]],
      RAZAO:            ['', [Validators.required, Validators.maxLength(100)]],
      FANTASIA:         ['', Validators.maxLength(60)],
      CNPJ:             ['', Validators.maxLength(18)],
      IE:               ['', Validators.maxLength(20)],
      INSC_MUNICIPAL:   ['', Validators.maxLength(20)],
      EMAIL:            ['', [Validators.email, Validators.maxLength(100)]],
      FONE1:            ['', Validators.maxLength(20)],
      FAX:              ['', Validators.maxLength(20)],
      FONE2:            ['', Validators.maxLength(20)],
      CONTATO:          ['', Validators.maxLength(60)],
      NUM_CONTRATO:     ['', Validators.maxLength(30)],
      DT_EMPRESA:       [null],
      DT_VCTO_CONTRATO: [null],
      FLG_ATIVO:        [true],
      FLG_ESPECIAL:     [false],
      // Endereço Principal
      CEP:       ['', Validators.maxLength(9)],
      ESTADO:    ['', Validators.maxLength(2)],
      CIDADE:    ['', Validators.maxLength(60)],
      BAIRRO:    ['', Validators.maxLength(60)],
      ENDERECO:  ['', Validators.maxLength(100)],
      LATITUDE:  ['', Validators.maxLength(20)],
      LONGITUDE: ['', Validators.maxLength(20)],
      // Observações
      LEMBRETE:               [''],
      OBS:                    [''],
      OBS_GERAL:              [''],
      OBS_MOTORISTA:          [''],
      RESTRICOES:             ['', Validators.maxLength(200)],
      LISTA_COMPARTILHAMENTO: ['', Validators.maxLength(100)],
    });

    if (!this.prefill && typeof history !== 'undefined' && (history as any).state?.prefill) {
      this.prefill = (history.state as { prefill: { RAZAO?: string; FANTASIA?: string } }).prefill;
    }

    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((pm) => {
      const param = pm.get('id');
      this.isNovo = param === 'novo';

      if (this.isNovo) {
        this.idCarregado = null;
        this.form.reset({
          COD_EMPRESA: null, RAZAO: '', FANTASIA: '', CNPJ: '', IE: '', INSC_MUNICIPAL: '', EMAIL: '', FONE1: '', FAX: '', FONE2: '', CONTATO: '', NUM_CONTRATO: '', DT_EMPRESA: null, DT_VCTO_CONTRATO: null, FLG_ATIVO: true, FLG_ESPECIAL: false, CEP: '', ESTADO: '', CIDADE: '', BAIRRO: '', ENDERECO: '', LATITUDE: '', LONGITUDE: '', LEMBRETE: '', OBS: '', OBS_GERAL: '', OBS_MOTORISTA: '', RESTRICOES: '', LISTA_COMPARTILHAMENTO: '',
        });
        this.carregando  = false;
        this.sincronizando = false;
        this.sugerirProximoCodigo();
        return;
      }
      if (param == null) return;
      const n = Number(param);
      if (!Number.isFinite(n) || n <= 0) return;
      if (this.idCarregado === n) return;
      this.id         = n;
      this.idCarregado = n;
      this.carregar();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  sugerirProximoCodigo(): void {
    this.carregandoSugestaoCodigo = true;
    this.service.proximoCodigoSugerido().subscribe({
      next: ({ proximo }) => {
        this.form.patchValue({ COD_EMPRESA: proximo });
        this.carregandoSugestaoCodigo = false;
      },
      error: () => {
        this.carregandoSugestaoCodigo = false;
        this.snack.open('Não foi possível obter o próximo código. Informe o código manualmente.', 'Fechar', { duration: 4000 });
      },
    });
  }

  carregar(): void {
    if (this.prefill) {
      this.form.patchValue({
        RAZAO:    this.prefill.RAZAO    ?? '',
        FANTASIA: this.prefill.FANTASIA ?? '',
      });
      this.sincronizando = true;
    } else {
      this.carregando = true;
    }
    this.service.buscarPorId(this.id).subscribe({
      next: (e) => {
        this.form.patchValue({
          ...e,
          FLG_ATIVO:    e.FLG_ATIVO    !== '0',
          FLG_ESPECIAL: e.FLG_ESPECIAL === '1',
          DT_EMPRESA:        e.DT_EMPRESA       ? new Date(e.DT_EMPRESA)       : null,
          DT_VCTO_CONTRATO:  e.DT_VCTO_CONTRATO ? new Date(e.DT_VCTO_CONTRATO) : null,
        });
        this.carregando  = false;
        this.sincronizando = false;
        this.prefill     = null;
      },
      error: (err) => {
        console.error('Erro ao carregar empresa:', err);
        this.snack.open('Erro ao carregar empresa. Verifique se o servidor está rodando.', 'Fechar', { duration: 5000 });
        this.carregando  = false;
        this.sincronizando = false;
      },
    });
  }

  salvar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.salvando = true;

    const v     = this.form.getRawValue();
    const flgA  = v.FLG_ATIVO    ? '1' : '0';
    const flgE  = v.FLG_ESPECIAL ? '1' : '0';
    const base  = { ...v, FLG_ATIVO: flgA, FLG_ESPECIAL: flgE };

    let dados: Record<string, unknown> = { ...base };
    if (this.isNovo) {
      const cod = Number(v.COD_EMPRESA);
      dados = { ...dados, COD_EMPRESA: Number.isFinite(cod) && cod > 0 ? cod : 0 };
    } else {
      const { COD_EMPRESA: _c, ...rest } = v;
      dados = { ...rest, FLG_ATIVO: flgA, FLG_ESPECIAL: flgE };
    }

    const op: Observable<any> = this.isNovo
      ? this.service.criar(dados)
      : this.service.atualizar(this.id, dados);

    op.subscribe({
      next: (res) => {
        if (this.isNovo && res && typeof (res as { COD_EMPRESA?: number }).COD_EMPRESA === 'number') {
          const cod = (res as { COD_EMPRESA: number }).COD_EMPRESA;
          this.salvando = false;
          this.snack.open(`Empresa #${cod} salva. Carregando ficha…`, 'Fechar', { duration: 3000 });
          this.idCarregado = null;
          this.router.navigate(['/home/empresas', cod], { replaceUrl: true });
          return;
        }
        this.salvando = false;
        this.snack.open('Empresa atualizada com sucesso!', 'Fechar', { duration: 3000 });
        this.voltar();
      },
      error: (err: unknown) => {
        console.error('Erro ao salvar:', err);
        this.salvando = false;
        if (err instanceof HttpErrorResponse && err.status === 409) {
          const m = (err.error as { error?: string })?.error ?? 'Código já em uso. Escolha outro valor.';
          this.snack.open(m, 'Fechar', { duration: 5000 });
          return;
        }
        this.snack.open('Erro ao salvar. Tente novamente.', 'Fechar', { duration: 3000 });
      },
    });
  }

  confirmarExclusao(): void {
    const ok = confirm(`Deseja excluir a empresa #${this.id}?\nEsta ação não pode ser desfeita.`);
    if (!ok) return;
    this.excluindo = true;
    this.service.excluir(this.id).subscribe({
      next: () => {
        this.snack.open('Empresa excluída.', 'Fechar', { duration: 3000 });
        this.voltar();
      },
      error: (err) => {
        console.error('Erro ao excluir:', err);
        this.snack.open('Erro ao excluir.', 'Fechar', { duration: 3000 });
        this.excluindo = false;
      },
    });
  }

  voltar(): void {
    this.router.navigate(['/home/empresas']);
  }
}
