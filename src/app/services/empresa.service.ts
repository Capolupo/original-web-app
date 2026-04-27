import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { resolveApiBaseUrl } from '../../environments/resolve-api-base';

export interface Empresa {
  COD_EMPRESA:             number;
  RAZAO:                   string;
  FANTASIA:                string;
  CNPJ?:                   string;
  IE?:                     string;
  INSC_MUNICIPAL?:         string;
  EMAIL?:                  string;
  FONE1?:                  string;
  FAX?:                    string;
  FONE2?:                  string;
  CONTATO?:                string;
  NUM_CONTRATO?:           string;
  DT_EMPRESA?:             string;
  DT_VCTO_CONTRATO?:       string;
  FLG_ATIVO?:              string;
  FLG_ESPECIAL?:           string;
  // Endereço Principal
  CEP?:                    string;
  ESTADO?:                 string;
  CIDADE?:                 string;
  BAIRRO?:                 string;
  ENDERECO?:               string;
  LATITUDE?:               string;
  LONGITUDE?:              string;
  // Observações / Outros
  LEMBRETE?:               string;
  OBS?:                    string;
  OBS_GERAL?:              string;
  OBS_MOTORISTA?:          string;
  RESTRICOES?:             string;
  LISTA_COMPARTILHAMENTO?: string;
}

export interface ListaEmpresasResponse {
  data: Empresa[];
  total: number;
}

export interface ListaParams {
  page: number;
  pageSize: number;
  search: string;
  sortField: string;
  sortDir: 'asc' | 'desc';
}

@Injectable({ providedIn: 'root' })
export class EmpresaService {
  private readonly API = `${resolveApiBaseUrl(environment.apiBaseUrl)}/api/empresas`;

  constructor(private http: HttpClient) {}

  /** Próximo código sugerido: MAX(COD_EMPRESA) + 1 (tabela sem identity) */
  proximoCodigoSugerido(): Observable<{ proximo: number }> {
    return this.http.get<{ proximo: number }>(`${this.API}/proximo-codigo`);
  }

  listar(params: ListaParams): Observable<ListaEmpresasResponse> {
    const p = new HttpParams()
      .set('page',      String(params.page))
      .set('pageSize',  String(params.pageSize))
      .set('search',    params.search)
      .set('sortField', params.sortField)
      .set('sortDir',   params.sortDir);
    return this.http.get<ListaEmpresasResponse>(this.API, { params: p });
  }

  buscarPorId(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.API}/${id}`);
  }

  criar(empresa: Partial<Empresa>): Observable<{ COD_EMPRESA: number }> {
    return this.http.post<{ COD_EMPRESA: number }>(this.API, empresa);
  }

  atualizar(id: number, empresa: Partial<Empresa>): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.API}/${id}`, empresa);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API}/${id}`);
  }

  // Usado pelo EmpresaSeletor (autocomplete em outros formulários)
  buscar(termo: string): Observable<Empresa[]> {
    const params = new HttpParams().set('termo', termo);
    return this.http.get<Empresa[]>(`${this.API}/busca`, { params });
  }
}
