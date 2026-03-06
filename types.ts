export interface DailyData {
  data: string;
  leads: number;
  gasto: number;
  cpl: number;
  cpc: number;
  ctr: number;
  impressoes: number;
  frequencia: number;
  cliques: number;
  connectRate: number;
  viewsPagina: number;
  conversaoPagina: number;
}

export interface Totals {
  totalLeads: number;
  totalGasto: number;
  totalCliques: number;
  totalImpressoes: number;
  cplMedio: number;
  ctrMedio: number;
  connectRateMedio: number;
  conversaoPaginaMedio: number;
}

export interface Goals {
  orcamento: number;
  leads: number;
  cpl: number;
  dataInicio: string;
  dataFim: string;
}

export interface ApiResponse {
  success: boolean;
  dados: DailyData[];
  totais: Totals;
  metas: Goals;
  ultimaAtualizacao: string;
  message?: string;
}
