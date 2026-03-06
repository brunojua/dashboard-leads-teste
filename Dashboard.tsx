import React, { useState, useEffect, useCallback } from 'react';
import { 
  RefreshCw, 
  DollarSign, 
  Users, 
  Target, 
  CalendarDays, 
  TrendingUp, 
  AlertCircle,
  PieChart,
  Code
} from 'lucide-react';
import { ApiResponse, DailyData, Totals, Goals } from './types';
import { formatCurrency, parseCleanNumber, calculateDaysRemaining, formatDate } from './utils';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import MetricCard from './components/MetricCard';
import StatCard from './components/StatCard';
import ChartsSection from './components/ChartsSection';
import DataTable from './components/DataTable';

// URL Corrigida (Nova)
const API_URL = 'https://script.google.com/macros/s/AKfycbzUc-yubqJNMjlBy59Mmgih7DypuDCk57jq5xRrZ2UUM5q8M8xfBjtdhFe_XhbwzaCuCA/exec';

// Helper function to safely get properties regardless of case (Orcamento vs orcamento)
const getSafeProperty = (obj: any, key: string) => {
  if (!obj || typeof obj !== 'object') return undefined;
  
  // 1. Try direct access
  if (obj[key] !== undefined) return obj[key];
  
  // 2. Try lowercase match
  const lowerKey = key.toLowerCase();
  const keys = Object.keys(obj);
  const foundKey = keys.find(k => k.toLowerCase() === lowerKey);
  
  return foundKey ? obj[foundKey] : undefined;
};

const Dashboard: React.FC = () => {
  // --- ESTADOS ---
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [dados, setDados] = useState<DailyData[]>([]);
  const [totais, setTotais] = useState<Totals | null>(null);
  const [metas, setMetas] = useState<Goals | null>(null);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<Date | null>(null);
  const [lastUpdatedDisplay, setLastUpdatedDisplay] = useState<string>('');
  
  // Função para carregar dados (GET)
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      
      // Adiciona timestamp para evitar cache do navegador
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);

      if (!response.ok) throw new Error('Falha ao buscar dados');
      
      const jsonData: ApiResponse = await response.json();
      console.log('--- FETCH RECEBIDO ---', jsonData);

      if (jsonData.success || jsonData.dados) {
        // Processamento seguro dos dados diários
        const safeDados = (jsonData.dados || []).map(d => ({
          ...d,
          leads: parseCleanNumber(getSafeProperty(d, 'leads')),
          gasto: parseCleanNumber(getSafeProperty(d, 'gasto')),
          cpl: parseCleanNumber(getSafeProperty(d, 'cpl')),
          cpc: parseCleanNumber(getSafeProperty(d, 'cpc')),
          ctr: parseCleanNumber(getSafeProperty(d, 'ctr')),
          impressoes: parseCleanNumber(getSafeProperty(d, 'impressoes')),
          frequencia: parseCleanNumber(getSafeProperty(d, 'frequencia')),
          cliques: parseCleanNumber(getSafeProperty(d, 'cliques')),
          connectRate: parseCleanNumber(getSafeProperty(d, 'connectRate')),
          viewsPagina: parseCleanNumber(getSafeProperty(d, 'viewsPagina')),
          conversaoPagina: parseCleanNumber(getSafeProperty(d, 'conversaoPagina')),
        }));
        setDados(safeDados);

        // Processamento seguro dos totais
        if (jsonData.totais) {
          const t = jsonData.totais;
          const safeTotais: Totals = {
            totalLeads: parseCleanNumber(getSafeProperty(t, 'totalLeads')),
            totalGasto: parseCleanNumber(getSafeProperty(t, 'totalGasto')),
            totalCliques: parseCleanNumber(getSafeProperty(t, 'totalCliques')),
            totalImpressoes: parseCleanNumber(getSafeProperty(t, 'totalImpressoes')),
            cplMedio: parseCleanNumber(getSafeProperty(t, 'cplMedio')),
            ctrMedio: parseCleanNumber(getSafeProperty(t, 'ctrMedio')),
            connectRateMedio: parseCleanNumber(getSafeProperty(t, 'connectRateMedio')),
            conversaoPaginaMedio: parseCleanNumber(getSafeProperty(t, 'conversaoPaginaMedio')),
          };
          setTotais(safeTotais);
        }

        // Processamento seguro das metas (COM BUSCA CASE INSENSITIVE)
        const metasRaw = getSafeProperty(jsonData, 'metas');
        
        if (metasRaw) {
          const safeMetas: Goals = {
            orcamento: parseCleanNumber(getSafeProperty(metasRaw, 'orcamento')),
            leads: parseCleanNumber(getSafeProperty(metasRaw, 'leads')),
            cpl: parseCleanNumber(getSafeProperty(metasRaw, 'cpl')),
            dataInicio: getSafeProperty(metasRaw, 'dataInicio') || new Date().toISOString(),
            dataFim: getSafeProperty(metasRaw, 'dataFim') || new Date().toISOString()
          };
          setMetas(safeMetas);
        } else {
            console.warn('Objeto "metas" não encontrado no JSON');
            setMetas(null);
        }

        const updateTime = getSafeProperty(jsonData, 'ultimaAtualizacao');
        if (updateTime) {
          setUltimaAtualizacao(parseISO(updateTime));
        }
      } else {
        throw new Error('Formato de dados inválido recebido da API');
      }

    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados. Verifique sua conexão.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // --- LÓGICA DO BOTÃO ATUALIZAR AGORA ---
  const handleAtualizarAgora = async () => {
    setIsUpdating(true);
    
    try {
      // PASSO 1: Fazer POST
      console.log('🔄 1. Solicitando atualização ao servidor...');
      
      const postResponse = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action: 'update', timestamp: new Date().getTime() })
      });
      
      const postResult = await postResponse.json();
      
      if (postResult.success === false) {
        throw new Error(postResult.message || 'Erro ao atualizar dados no servidor');
      }
      
      console.log('✅ Solicitação enviada. Aguardando processamento...');
      
      // PASSO 2: AGUARDAR 6 SEGUNDOS
      await new Promise(resolve => setTimeout(resolve, 6000));
      
      // PASSO 3: Buscar dados novos
      console.log('📊 3. Buscando dados atualizados...');
      
      await fetchData(); 
      
      console.log('✅ Dashboard sincronizado!');
      
    } catch (error: any) {
      console.error('❌ Erro ao atualizar:', error);
      if (error.message === 'Failed to fetch') {
         console.log('⚠️ Erro de rede no POST, mas tentando buscar dados novos mesmo assim...');
         await new Promise(resolve => setTimeout(resolve, 6000));
         await fetchData();
      } else {
         alert(`Erro ao atualizar: ${error.message || 'Tente novamente.'}`);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  // Carrega dados ao montar
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Atualiza timer "há X minutos"
  useEffect(() => {
    if (ultimaAtualizacao) {
      const updateTime = () => {
        try {
          const timeAgo = formatDistanceToNow(ultimaAtualizacao, { addSuffix: true, locale: ptBR });
          setLastUpdatedDisplay(timeAgo);
        } catch (e) {
          setLastUpdatedDisplay('Recentemente');
        }
      };
      updateTime();
      const interval = setInterval(updateTime, 60000);
      return () => clearInterval(interval);
    }
  }, [ultimaAtualizacao]);

  // --- RENDERIZAÇÃO ---

  if (isLoading && !totais) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-gray-500 font-medium">Conectando ao Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !totais) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-red-100 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Erro de Conexão</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => fetchData()}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  // Tratamento de dados nulos/vazios
  const safeMetas = metas || { 
    orcamento: 0, leads: 0, cpl: 0, 
    dataInicio: new Date().toISOString(), dataFim: new Date().toISOString() 
  };
  
  const safeTotais = totais || { 
    totalLeads: 0, totalGasto: 0, totalCliques: 0, totalImpressoes: 0, 
    cplMedio: 0, ctrMedio: 0, connectRateMedio: 0, conversaoPaginaMedio: 0 
  };
  
  const finalTotais = {
    ...safeTotais,
    ctrMedio: safeTotais.ctrMedio || (safeTotais.totalImpressoes > 0 ? (safeTotais.totalCliques / safeTotais.totalImpressoes) * 100 : 0)
  };

  const isMetasMissing = !metas;

  // --- CÁLCULOS ---
  const budget = safeMetas.orcamento || 0;
  const spend = finalTotais.totalGasto || 0;
  const spendPct = budget > 0 ? (spend / budget) * 100 : 0;
  const spendStatus = spendPct < 100 ? 'success' : 'danger';
  const spendBadge = spendPct < 100 ? 'Dentro do orçamento' : 'Orçamento estourado';
  const budgetRemaining = budget - spend;

  const leadsGoal = safeMetas.leads || 0;
  const totalLeads = finalTotais.totalLeads || 0;
  const leadsPct = leadsGoal > 0 ? (totalLeads / leadsGoal) * 100 : 0;
  let leadsStatus: 'success' | 'warning' | 'danger' = 'danger';
  if (leadsPct > 70) leadsStatus = 'success';
  else if (leadsPct >= 40) leadsStatus = 'warning';
  
  const leadsRemaining = Math.max(0, leadsGoal - totalLeads);

  const cplGoal = safeMetas.cpl || 0;
  const cplAvg = finalTotais.cplMedio || 0;
  const cplDiff = cplAvg - cplGoal;
  const cplStatus = cplAvg <= cplGoal ? 'success' : 'danger';
  const cplDiffFormatted = formatCurrency(Math.abs(cplDiff));
  const cplMessage = cplDiff <= 0 ? `R$ ${cplDiffFormatted} abaixo da meta` : `R$ ${cplDiffFormatted} acima da meta`;

  const daysRemaining = calculateDaysRemaining(safeMetas.dataFim || new Date().toISOString());
  const leadsPerDayNeeded = daysRemaining > 0 ? (leadsRemaining / daysRemaining) : 0;
  const totalDaysSoFar = dados.length || 1;
  const avgLeadsPerDay = totalLeads / totalDaysSoFar;

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Dashboard Meta Ads</h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isUpdating ? 'bg-blue-500 animate-ping' : 'bg-green-500'}`}></span>
              {ultimaAtualizacao 
                ? `Atualizado ${lastUpdatedDisplay}` 
                : 'Carregando data...'}
            </p>
          </div>
          
          <button 
            onClick={handleAtualizarAgora}
            disabled={isUpdating}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-white shadow-sm transition-all
              ${isUpdating ? 'bg-blue-400 cursor-not-allowed' : 'bg-primary hover:bg-blue-600 active:scale-95'}
            `}
          >
            <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
            {isUpdating ? 'Processando (aguarde)...' : 'Atualizar Agora'}
          </button>
        </div>

        {/* Warning Metas */}
        {isMetasMissing && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 animate-in fade-in slide-in-from-top-4">
            <div className="flex items-start gap-3">
              <Code className="w-5 h-5 text-orange-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-orange-900">Atenção: Metas não detectadas corretamente</h3>
                <p className="text-sm text-orange-800 mt-1">
                  Não foi possível ler as metas do JSON retornado. Verifique se o objeto "metas" existe na resposta da API.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cards Principais */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard 
            title="Total Gasto"
            currentValue={formatCurrency(spend)}
            targetValue={formatCurrency(budget)}
            percentage={budget > 0 ? spendPct : 0}
            icon={DollarSign}
            colorStatus={spendStatus}
            details={`${formatCurrency(Math.abs(budgetRemaining))} ${budgetRemaining >= 0 ? 'restantes' : 'excedidos'}`}
            footerText={budget > 0 ? spendBadge : 'Meta não definida'}
          />
          <MetricCard 
            title="Total Leads"
            currentValue={totalLeads.toString()}
            targetValue={leadsGoal.toString()}
            percentage={leadsGoal > 0 ? leadsPct : 0}
            icon={Users}
            colorStatus={leadsStatus}
            details={leadsGoal > 0 ? `Faltam ${leadsRemaining} leads` : 'Meta não definida'}
            footerText={leadsGoal > 0 ? `${leadsPct.toFixed(1)}% da meta atingida` : 'Sem meta de leads'}
          />
          <MetricCard 
            title="CPL Médio"
            currentValue={formatCurrency(cplAvg)}
            targetValue={formatCurrency(cplGoal)}
            percentage={cplGoal > 0 ? (cplAvg / cplGoal) * 100 : 0} 
            icon={Target}
            colorStatus={cplStatus}
            details={cplGoal > 0 ? cplMessage : 'Meta não definida'}
            footerText={cplGoal > 0 ? (cplStatus === 'success' ? 'Performance excelente' : 'Atenção necessária') : 'Sem meta de CPL'}
          />
        </div>

        {/* Métricas Secundárias */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard label="Faltam Captar" value={leadsRemaining} icon={PieChart} />
          <StatCard label="Dias Restantes" value={daysRemaining} icon={CalendarDays} subtext={safeMetas.dataFim ? `Fim: ${formatDate(safeMetas.dataFim)}` : ''} />
          <StatCard label="Meta Leads/Dia" value={leadsPerDayNeeded.toFixed(1)} icon={TrendingUp} subtext={`Atual: ${avgLeadsPerDay.toFixed(1)}/dia`} trendColor={avgLeadsPerDay >= leadsPerDayNeeded ? 'green' : 'red'} />
          <StatCard label="Saldo Orçamento" value={formatCurrency(budgetRemaining)} icon={DollarSign} trendColor={budgetRemaining > 0 ? 'green' : 'red'} />
          <StatCard label="Desvio CPL" value={`${cplDiff > 0 ? '+' : ''}${formatCurrency(cplDiff)}`} icon={Target} trendColor={cplDiff <= 0 ? 'green' : 'red'} />
        </div>

        {/* Gráficos e Tabela */}
        {finalTotais && <ChartsSection data={dados} totals={finalTotais} />}
        <DataTable data={dados} />

      </div>
    </div>
  );
};

export default Dashboard;