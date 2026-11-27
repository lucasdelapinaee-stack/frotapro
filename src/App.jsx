import React, { useState, useEffect, useMemo } from 'react';
import {
  Truck,
  Smartphone,
  Monitor,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
  Droplet,
  Compass,
  Plus,
  Search,
  History,
  Bell,
  ChevronRight,
  Link as LinkIcon,
  Calendar,
  Gauge,
  FileText,
  Disc,
  ShieldAlert,
  X,
  Printer,
  Filter,
  Camera,
  Image as ImageIcon,
  Lightbulb,
  Wind,
  Receipt,
  Eye,
  MapPin,
  Navigation,
  LogOut,
  LogIn,
  UserCheck,
  Building2,
  Users,
  IdCard,
  KeyRound,
  BadgeCheck,
  UserPlus,
  Cloud,
  RefreshCw
} from 'lucide-react';

// ============================================================================
// CLIENTE SUPABASE AUTOCONTIDO (COM FALLBACK SEGURO PARA AMBIENTE DE PREVIEW)
// ============================================================================
const SUPABASE_URL = 'https://ffgsrkcnsjxdyfkryjgm.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmZ3Nya2Nuc2p4ZHlma3J5amdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NzQzOTAsImV4cCI6MjExMTM1MDM5MH0.j2AC7x2ewJ13cs-sz_UrwXcWonbpsbnR4sLJfKQDzsY';

function createStandaloneSupabaseClient(url, key) {
  const restBase = `${url.replace(/\/+$/, '')}/rest/v1`;
  const storageBase = `${url.replace(/\/+$/, '')}/storage/v1`;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json'
  };

  function createQueryBuilder(table) {
    let queryString = '';
    let pendingMethod = 'GET';
    let pendingBody = null;
    let isSingle = false;

    const execute = async () => {
      try {
        const endpoint = `${restBase}/${table}${queryString ? `?${queryString}` : ''}`;
        const fetchHeaders = { ...headers };
        if (pendingMethod === 'POST' || pendingMethod === 'PATCH') {
          fetchHeaders.Prefer = 'return=representation';
        }

        const res = await fetch(endpoint, {
          method: pendingMethod,
          headers: fetchHeaders,
          body: pendingBody ? JSON.stringify(pendingBody) : undefined
        });

        const text = await res.text();
        let parsed = null;
        if (text) {
          try {
            parsed = JSON.parse(text);
          } catch {
            parsed = text;
          }
        }

        if (!res.ok) {
          const msg =
            (parsed && (parsed.message || parsed.error_description || parsed.hint)) ||
            `HTTP ${res.status} ao acessar ${table}`;
          return { data: null, error: { message: msg, status: res.status } };
        }

        if (isSingle) {
          const firstRow = Array.isArray(parsed) ? parsed[0] || null : parsed;
          return { data: firstRow, error: null };
        }

        return {
          data: Array.isArray(parsed) ? parsed : parsed ? [parsed] : [],
          error: null
        };
      } catch (err) {
        return {
          data: null,
          error: { message: err?.message || 'Erro de rede com o Supabase' }
        };
      }
    };

    const builder = {
      select(columns = '*') {
        const params = new URLSearchParams(queryString);
        params.set('select', columns);
        queryString = params.toString();
        return builder;
      },
      order(column, { ascending = true } = {}) {
        const params = new URLSearchParams(queryString);
        params.set('order', `${column}.${ascending ? 'asc' : 'desc'}`);
        queryString = params.toString();
        return builder;
      },
      eq(column, value) {
        const params = new URLSearchParams(queryString);
        params.set(column, `eq.${value}`);
        queryString = params.toString();
        return builder;
      },
      insert(rows) {
        pendingMethod = 'POST';
        pendingBody = rows;
        return builder;
      },
      update(values) {
        pendingMethod = 'PATCH';
        pendingBody = values;
        return builder;
      },
      single() {
        isSingle = true;
        return builder;
      },
      then(resolve, reject) {
        return execute().then(resolve, reject);
      }
    };

    return builder;
  }

  return {
    from(table) {
      return createQueryBuilder(table);
    },
    storage: {
      from(bucket) {
        return {
          async upload(filePath, blob, options = {}) {
            try {
              const uploadUrl = `${storageBase}/object/${bucket}/${filePath}`;
              const res = await fetch(uploadUrl, {
                method: 'POST',
                headers: {
                  apikey: key,
                  Authorization: `Bearer ${key}`,
                  'Content-Type': options.contentType || 'application/octet-stream',
                  'x-upsert': options.upsert ? 'true' : 'false'
                },
                body: blob
              });
              if (!res.ok) {
                const errText = await res.text();
                return { error: { message: errText || `Upload falhou (${res.status})` } };
              }
              return { error: null };
            } catch (err) {
              return { error: { message: err?.message || 'Falha no upload de imagem' } };
            }
          },
          getPublicUrl(filePath) {
            return {
              data: {
                publicUrl: `${storageBase}/object/public/${bucket}/${filePath}`
              }
            };
          }
        };
      }
    }
  };
}

const supabase = createStandaloneSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================================
// GERADOR DE IMAGENS DE TESTE (SVG DATA URL) PARA TESTES RÁPIDOS DO MOTORISTA
// ============================================================================
function createSamplePhotoDataUrl(
  titulo,
  subtitulo,
  corFundo = '#0f172a',
  corDestaque = '#f59e0b'
) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="${corFundo}" />
      <rect x="24" y="24" width="592" height="352" rx="18" fill="none" stroke="${corDestaque}" stroke-width="4" stroke-dasharray="10 6"/>
      <circle cx="320" cy="145" r="42" fill="${corDestaque}" fill-opacity="0.2" stroke="${corDestaque}" stroke-width="3"/>
      <text x="320" y="153" font-family="monospace, sans-serif" font-size="24" font-weight="bold" fill="${corDestaque}" text-anchor="middle">CAM</text>
      <text x="320" y="232" font-family="sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle">${titulo}</text>
      <text x="320" y="268" font-family="monospace, sans-serif" font-size="18" fill="#cbd5e1" text-anchor="middle">${subtitulo}</text>
      <text x="320" y="330" font-family="sans-serif" font-size="13" fill="#94a3b8" text-anchor="middle">Comprovante Fotográfico (Motorista) • FrotaControl Pro</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ============================================================================
// FUNÇÃO DE UPLOAD DE IMAGEM PARA O SUPABASE STORAGE (EXCLUSIVO MOTORISTA)
// ============================================================================
async function uploadPhotoToSupabase(dataUrlOrFile, folder = 'comprovantes') {
  if (!dataUrlOrFile) return null;
  try {
    let blob;
    if (typeof dataUrlOrFile === 'string' && dataUrlOrFile.startsWith('data:')) {
      const res = await fetch(dataUrlOrFile);
      blob = await res.blob();
    } else if (dataUrlOrFile instanceof File || dataUrlOrFile instanceof Blob) {
      blob = dataUrlOrFile;
    } else {
      return dataUrlOrFile;
    }

    const ext = blob.type.includes('svg') ? 'svg' : 'jpg';
    const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from('frotacontrol-fotos')
      .upload(filePath, blob, { contentType: blob.type || 'image/jpeg', upsert: false });

    if (error) {
      console.warn('Fallback local para foto (verifique bucket frotacontrol-fotos):', error.message);
      return typeof dataUrlOrFile === 'string' ? dataUrlOrFile : null;
    }

    const { data: publicUrlData } = supabase.storage
      .from('frotacontrol-fotos')
      .getPublicUrl(filePath);

    return (
      publicUrlData?.publicUrl || (typeof dataUrlOrFile === 'string' ? dataUrlOrFile : null)
    );
  } catch (err) {
    console.warn('Erro ao enviar foto:', err);
    return typeof dataUrlOrFile === 'string' ? dataUrlOrFile : null;
  }
}

const CHECKLIST_ITEMS = [
  { id: 'pneus', grupo: 'Rodagem', label: 'Pneus, Calibragem e Estepe (sem bolhas/cortes)' },
  { id: 'luzes', grupo: 'Elétrica', label: 'Faróis, Setas, Luz de Freio e Ré' },
  { id: 'freios', grupo: 'Segurança', label: 'Freios, Balões de Ar e Cuícas (sem vazamentos)' },
  { id: 'fluidos', grupo: 'Motor', label: 'Nível de Óleo, Água do Radiador e Arla 32' },
  { id: 'cabine', grupo: 'Cabine', label: 'Tacógrafo, Retrovisores, Limpadores e Documentos' },
  { id: 'carroceria', grupo: 'Implemento', label: 'Baú / Sider / Lona / Trava de Quinta Roda' }
];

const CATEGORIES = ['Todos', 'Cavalo Mecânico', 'Carreta / Implemento', 'Truck', 'Toco', 'Van'];

// ============================================================================
// CÁLCULO DE SAÚDE DO VEÍCULO (ÓLEO 20K INTERNO + ALINHAMENTO 10K/10K)
// ============================================================================
function getVehicleHealth(vehicle) {
  const temOleo = vehicle.categoria !== 'Carreta / Implemento' && vehicle.intervaloOleo > 0;
  const kmRestanteOleo = temOleo
    ? vehicle.kmUltimaTrocaOleo + vehicle.intervaloOleo - vehicle.kmAtual
    : null;

  const intervaloEtapa = vehicle.intervaloAlinhamentoEtapa || 10000;
  const kmMetaAlinhamento = vehicle.kmBaseAlinhamento + intervaloEtapa;
  const kmRestanteAlinhamento = kmMetaAlinhamento - vehicle.kmAtual;
  const etapaAtualLabel =
    vehicle.proximaEtapaAlinhamento === 'REVISAO'
      ? 'Revisão de Alinhamento (10k)'
      : 'Alinhamento e Balanceamento Completo';

  const temAvariaChecklist = vehicle.ultimoChecklist?.status === 'AVARIA';

  let statusExterno = 'VERDE';
  if (kmRestanteAlinhamento <= 0) {
    statusExterno = 'VERMELHO';
  } else if (kmRestanteAlinhamento <= 1500) {
    statusExterno = 'AMARELO';
  }

  let statusGeral = statusExterno;
  const motivosLider = [];

  if (temAvariaChecklist) {
    statusGeral = 'VERMELHO';
    motivosLider.push('Avaria reportada no checklist diário');
  }

  if (kmRestanteOleo !== null) {
    if (kmRestanteOleo <= 0) {
      statusGeral = 'VERMELHO';
      motivosLider.push(
        `[Interno] Troca de óleo vencida há ${Math.abs(kmRestanteOleo).toLocaleString('pt-BR')} km`
      );
    } else if (kmRestanteOleo <= 2000) {
      if (statusGeral !== 'VERMELHO') statusGeral = 'AMARELO';
      motivosLider.push(
        `[Interno] Troca de óleo vence em ${kmRestanteOleo.toLocaleString('pt-BR')} km`
      );
    }
  }

  if (kmRestanteAlinhamento <= 0) {
    statusGeral = 'VERMELHO';
    motivosLider.push(
      `[Externo] ${etapaAtualLabel} vencido(a) há ${Math.abs(kmRestanteAlinhamento).toLocaleString(
        'pt-BR'
      )} km`
    );
  } else if (kmRestanteAlinhamento <= 1500) {
    if (statusGeral !== 'VERMELHO') statusGeral = 'AMARELO';
    motivosLider.push(
      `[Externo] ${etapaAtualLabel} em ${kmRestanteAlinhamento.toLocaleString('pt-BR')} km`
    );
  }

  return {
    statusGeral,
    statusExterno,
    kmRestanteOleo,
    kmRestanteAlinhamento,
    kmMetaAlinhamento,
    etapaAtualLabel,
    temAvariaChecklist,
    motivosLider
  };
}

// ============================================================================
// MAPEAMENTO ENTRE COLUNAS DO SUPABASE (snake_case) E O APP (camelCase)
// ============================================================================
function mapDriverFromDb(row) {
  return {
    id: row.id,
    codigoEmpresa: row.codigo_empresa,
    nome: row.nome,
    cnhNumero: row.cnh_numero,
    cnhCategoria: row.cnh_categoria,
    unidade: row.unidade,
    senha: row.senha,
    ativo: row.ativo
  };
}

function mapVehicleFromDb(row) {
  return {
    id: row.id,
    placa: row.placa,
    modelo: row.modelo,
    categoria: row.categoria,
    unidade: row.unidade || 'Matriz - Matão',
    prestadoraAlinhamento: row.prestadora_alinhamento || 'RECAPEX',
    motorista: row.motorista_atual || 'Não atribuído',
    kmAtual: Number(row.km_atual) || 0,
    intervaloOleo: Number(row.intervalo_oleo) || 0,
    kmUltimaTrocaOleo: Number(row.km_ultima_troca_oleo) || 0,
    proximaEtapaAlinhamento: row.proxima_etapa_alinhamento || 'COMPLETO',
    kmBaseAlinhamento: Number(row.km_base_alinhamento) || 0,
    intervaloAlinhamentoEtapa: Number(row.intervalo_alinhamento_etapa) || 10000,
    carretaVinculadaId: row.carreta_vinculada_id || null,
    ultimoChecklist: row.ultimo_checklist || {
      data: '',
      motorista: '',
      status: 'OK',
      itensComProblema: []
    }
  };
}

function mapHistoryFromDb(row) {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    tipo: row.tipo,
    data: row.data,
    km: Number(row.km) || 0,
    descricao: row.descricao,
    oficina: row.oficina,
    custo: Number(row.custo) || 0,
    detalhesPneu: row.detalhes_pneu || null,
    fotoKm: row.foto_km || null,
    fotoEtiqueta: row.foto_etiqueta || null
  };
}

function mapOccurrenceFromDb(row) {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    placa: row.placa,
    motorista: row.motorista,
    categoriaOcorrencia: row.categoria_ocorrencia,
    descricao: row.descricao,
    km: Number(row.km) || 0,
    dataAbertura: row.data_abertura,
    status: row.status,
    fotoAvaria: row.foto_avaria || null,
    dataResolucao: row.data_resolucao || null,
    observacaoResolucao: row.observacao_resolucao || '',
    fotoRecibo: row.foto_recibo || null
  };
}

function mapTripFromDb(row) {
  return {
    id: row.id,
    status: row.status,
    vehicleId: row.vehicle_id,
    placaVeiculo: row.placa_veiculo,
    carretaId: row.carreta_id || null,
    placaCarreta: row.placa_carreta || null,
    motorista: row.motorista,
    destino: row.destino,
    dataSaida: row.data_saida,
    kmSaida: Number(row.km_saida) || 0,
    avariaSaida: row.avaria_saida || { possui: false, descricao: '', foto: null },
    dataRetorno: row.data_retorno || null,
    kmRetorno: row.km_retorno !== null ? Number(row.km_retorno) : null,
    avariaRetorno: row.avaria_retorno || null,
    pendenciaNaoRealizada: row.pendencia_nao_realizada || null
  };
}

// Busca segura com fallback caso alguma tabela não tenha a coluna `criado_em`
async function fetchTableOrdered(table) {
  const orderedRes = await supabase.from(table).select('*').order('criado_em', { ascending: false });
  if (!orderedRes.error) return orderedRes;
  return supabase.from(table).select('*');
}

// ============================================================================
// COMPONENTE PRINCIPAL CONECTADO AO SUPABASE
// ============================================================================
export default function App() {
  const [activeMode, setActiveMode] = useState('leader'); // 'leader' | 'driver'
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [history, setHistory] = useState([]);
  const [occurrences, setOccurrences] = useState([]);
  const [trips, setTrips] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  // ==========================================================================
  // CARREGAMENTO INICIAL E SINCRONIZAÇÃO COM SUPABASE
  // ==========================================================================
  const fetchAllFromSupabase = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setIsSyncing(true);
    try {
      const [drvRes, vehRes, histRes, occRes, tripRes] = await Promise.all([
        fetchTableOrdered('motoristas'),
        fetchTableOrdered('veiculos'),
        fetchTableOrdered('manutencoes'),
        fetchTableOrdered('ocorrencias'),
        fetchTableOrdered('viagens')
      ]);

      if (drvRes.error) throw drvRes.error;
      if (vehRes.error) throw vehRes.error;
      if (histRes.error) throw histRes.error;
      if (occRes.error) throw occRes.error;
      if (tripRes.error) throw tripRes.error;

      setDrivers((drvRes.data || []).map(mapDriverFromDb));
      setVehicles((vehRes.data || []).map(mapVehicleFromDb));
      setHistory((histRes.data || []).map(mapHistoryFromDb));
      setOccurrences((occRes.data || []).map(mapOccurrenceFromDb));
      setTrips((tripRes.data || []).map(mapTripFromDb));
    } catch (err) {
      console.error('Erro ao carregar dados do Supabase:', err);
      showToast('Erro de conexão com o banco Supabase. Verifique sua internet.', 'error');
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchAllFromSupabase(false);
  }, []);

  // Popular frota inicial de exemplo caso o banco esteja vazio (com 1 clique)
  const handleSeedInitialVehicles = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const sampleVehicles = [
        {
          placa: 'RTA-4E21',
          modelo: 'Scania R450 Highline 6x2',
          categoria: 'Cavalo Mecânico',
          unidade: 'Matriz - Matão',
          prestadora_alinhamento: 'RECAPEX',
          motorista_atual: 'Carlos Eduardo',
          km_atual: 319100,
          intervalo_oleo: 20000,
          km_ultima_troca_oleo: 300000,
          proxima_etapa_alinhamento: 'REVISAO',
          km_base_alinhamento: 310000,
          intervalo_alinhamento_etapa: 10000,
          ultimo_checklist: {
            data: nowStr,
            motorista: 'Carlos Eduardo',
            status: 'OK',
            itensComProblema: []
          }
        },
        {
          placa: 'BXC-9H44',
          modelo: 'Carreta Sider Randon 3 Eixos',
          categoria: 'Carreta / Implemento',
          unidade: 'Matriz - Matão',
          prestadora_alinhamento: 'RECAPEX',
          motorista_atual: 'Carlos Eduardo',
          km_atual: 319100,
          intervalo_oleo: 0,
          km_ultima_troca_oleo: 0,
          proxima_etapa_alinhamento: 'COMPLETO',
          km_base_alinhamento: 312000,
          intervalo_alinhamento_etapa: 10000,
          ultimo_checklist: {
            data: nowStr,
            motorista: 'Carlos Eduardo',
            status: 'OK',
            itensComProblema: []
          }
        },
        {
          placa: 'FGH-7J12',
          modelo: 'VW Constellation 24.280',
          categoria: 'Truck',
          unidade: 'Matriz - Matão',
          prestadora_alinhamento: 'RECAPEX',
          motorista_atual: 'Marcos Vinícius',
          km_atual: 182400,
          intervalo_oleo: 20000,
          km_ultima_troca_oleo: 162000,
          proxima_etapa_alinhamento: 'COMPLETO',
          km_base_alinhamento: 172000,
          intervalo_alinhamento_etapa: 10000,
          ultimo_checklist: {
            data: nowStr,
            motorista: 'Marcos Vinícius',
            status: 'OK',
            itensComProblema: []
          }
        }
      ];

      const { error } = await supabase.from('veiculos').insert(sampleVehicles);
      if (error) throw error;

      await fetchAllFromSupabase(true);
      showToast('Veículos iniciais cadastrados na nuvem!');
    } catch (err) {
      console.error(err);
      showToast('Erro ao inserir veículos de exemplo: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Estados do Painel do Líder
  const [leaderSection, setLeaderSection] = useState('frota');
  const [filterCategory, setFilterCategory] = useState('Todos');
  const [filterUnit, setFilterUnit] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState('TODOS');
  const [searchQuery, setSearchQuery] = useState('');

  // Modais
  const [selectedVehicleForHistory, setSelectedVehicleForHistory] = useState(null);
  const [historyInitialTab, setHistoryInitialTab] = useState('manutencoes');
  const [historyFilterType, setHistoryFilterType] = useState('Todos');
  const [selectedVehicleForMaint, setSelectedVehicleForMaint] = useState(null);
  const [isNewVehicleModalOpen, setIsNewVehicleModalOpen] = useState(false);
  const [isNewDriverModalOpen, setIsNewDriverModalOpen] = useState(false);
  const [previewPhotoModal, setPreviewPhotoModal] = useState(null);

  const vehiclesWithHealth = useMemo(() => {
    return vehicles.map(v => {
      const activeTrip = trips.find(
        t => t.status === 'EM_VIAGEM' && (t.vehicleId === v.id || t.carretaId === v.id)
      );
      const lastCompletedTrip = trips.find(
        t => t.status === 'CONCLUIDA' && (t.vehicleId === v.id || t.carretaId === v.id)
      );
      return {
        ...v,
        health: getVehicleHealth(v),
        activeTrip: activeTrip || null,
        lastCompletedTrip: lastCompletedTrip || null
      };
    });
  }, [vehicles, trips]);

  const openOccurrences = useMemo(() => {
    return occurrences.filter(o => o.status === 'ABERTA');
  }, [occurrences]);

  const kpis = useMemo(() => {
    const total = vehiclesWithHealth.length;
    const verdes = vehiclesWithHealth.filter(v => v.health.statusGeral === 'VERDE').length;
    const amarelos = vehiclesWithHealth.filter(v => v.health.statusGeral === 'AMARELO').length;
    const vermelhos = vehiclesWithHealth.filter(v => v.health.statusGeral === 'VERMELHO').length;
    return {
      total,
      verdes,
      amarelos,
      vermelhos,
      ocorrenciasAbertas: openOccurrences.length
    };
  }, [vehiclesWithHealth, openOccurrences]);

  const activeAlertsLeader = useMemo(() => {
    const list = [];
    vehiclesWithHealth.forEach(v => {
      v.health.motivosLider.forEach(motivo => {
        list.push({
          vehicleId: v.id,
          placa: v.placa,
          modelo: v.modelo,
          motorista: v.motorista,
          status: v.health.statusGeral,
          motivo
        });
      });
    });
    return list.sort((a, b) => (a.status === 'VERMELHO' ? -1 : 1));
  }, [vehiclesWithHealth]);

  const filteredVehicles = useMemo(() => {
    return vehiclesWithHealth.filter(v => {
      const matchCat = filterCategory === 'Todos' || v.categoria === filterCategory;
      const matchUnit =
        filterUnit === 'Todas' ||
        (v.unidade || 'Matriz - Matão').trim().toLowerCase() ===
          filterUnit.trim().toLowerCase();
      const matchStatus =
        filterStatus === 'TODOS'
          ? true
          : filterStatus === 'EM_VIAGEM'
          ? Boolean(v.activeTrip)
          : v.health.statusGeral === filterStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        v.placa.toLowerCase().includes(q) ||
        v.modelo.toLowerCase().includes(q) ||
        v.motorista.toLowerCase().includes(q) ||
        (v.unidade || '').toLowerCase().includes(q) ||
        (v.prestadoraAlinhamento || '').toLowerCase().includes(q);
      return matchCat && matchUnit && matchStatus && matchSearch;
    });
  }, [vehiclesWithHealth, filterCategory, filterUnit, filterStatus, searchQuery]);

  // ==========================================================================
  // 1. CHECKLIST INICIAL (SAÍDA DE VIAGEM) -> MOTORISTA ENVIA FOTOS
  // ==========================================================================
  const handleStartTripChecklist = async ({
    vehicleId,
    carretaId,
    motorista,
    kmSaida,
    destino,
    avariaSaida,
    checklistResults
  }) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const numericKm = Number(kmSaida);
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const todayIso = new Date().toISOString().split('T')[0];

      const veh = vehicles.find(v => v.id === vehicleId);
      const carreta =
        veh?.categoria === 'Cavalo Mecânico' && carretaId
          ? vehicles.find(c => c.id === carretaId)
          : null;

      const fotoAvariaUrl = avariaSaida?.foto
        ? await uploadPhotoToSupabase(avariaSaida.foto, 'avarias-saida')
        : null;

      const problemasChecklist = Object.entries(checklistResults)
        .filter(([, val]) => val.status === 'PROBLEMA')
        .map(([key, val]) => {
          const itemDef = CHECKLIST_ITEMS.find(i => i.id === key);
          return {
            item: itemDef ? itemDef.label : key,
            descricao: val.descricao || 'Item marcado com restrição na saída.',
            impedeViagem: !!val.impedeViagem
          };
        });

      if (avariaSaida?.possui && avariaSaida?.descricao) {
        problemasChecklist.unshift({
          item: 'Avaria na Saída',
          descricao: `${avariaSaida.descricao} (Destino: ${destino})`,
          impedeViagem: false
        });
      }

      const statusChecklist = problemasChecklist.length > 0 ? 'AVARIA' : 'OK';
      const nomeMotorista = motorista || veh?.motorista || 'Motorista';

      const { error: tripErr } = await supabase.from('viagens').insert({
        status: 'EM_VIAGEM',
        vehicle_id: vehicleId,
        placa_veiculo: veh?.placa || '',
        carreta_id: carreta ? carreta.id : null,
        placa_carreta: carreta ? carreta.placa : null,
        motorista: nomeMotorista,
        destino: destino.trim(),
        data_saida: nowStr,
        km_saida: numericKm,
        avaria_saida: {
          possui: !!avariaSaida?.possui,
          descricao: avariaSaida?.descricao?.trim() || '',
          foto: fotoAvariaUrl
        }
      });
      if (tripErr) throw tripErr;

      const newKmVeh = Math.max(veh?.kmAtual || 0, numericKm);
      const { error: vehErr } = await supabase
        .from('veiculos')
        .update({
          motorista_atual: nomeMotorista,
          km_atual: newKmVeh,
          carreta_vinculada_id:
            veh?.categoria === 'Cavalo Mecânico'
              ? carreta?.id || null
              : veh?.carretaVinculadaId,
          ultimo_checklist: {
            data: nowStr,
            motorista: nomeMotorista,
            status: statusChecklist,
            itensComProblema: problemasChecklist
          }
        })
        .eq('id', vehicleId);
      if (vehErr) throw vehErr;

      if (carreta) {
        const newKmCarreta = Math.max(carreta.kmAtual, numericKm);
        await supabase
          .from('veiculos')
          .update({
            motorista_atual: nomeMotorista,
            km_atual: newKmCarreta,
            ultimo_checklist: {
              data: nowStr,
              motorista: nomeMotorista,
              status: statusChecklist,
              itensComProblema: problemasChecklist
            }
          })
          .eq('id', carreta.id);
      }

      const descHist = `[CHECKLIST INICIAL • SAÍDA] Motorista ${nomeMotorista} iniciou viagem para ${destino.trim()}${
        carreta ? ` com carreta ${carreta.placa}` : ''
      }.${
        avariaSaida?.possui
          ? ` Avaria na saída: ${avariaSaida.descricao}.`
          : ' Veículo liberado sem avarias.'
      }`;

      const histInserts = [
        {
          vehicle_id: vehicleId,
          tipo: 'Checklist Inicial (Saída)',
          data: todayIso,
          km: numericKm,
          descricao: descHist,
          oficina: `Destino: ${destino.trim()}`,
          custo: 0,
          foto_etiqueta: fotoAvariaUrl
        }
      ];

      if (carreta) {
        histInserts.push({
          vehicle_id: carreta.id,
          tipo: 'Checklist Inicial (Saída)',
          data: todayIso,
          km: numericKm,
          descricao: `[ENGATE] Puxada pelo cavalo ${veh?.placa} • Motorista ${nomeMotorista} • Destino: ${destino.trim()}.`,
          oficina: `Cavalo: ${veh?.placa}`,
          custo: 0,
          foto_etiqueta: fotoAvariaUrl
        });
      }

      await supabase.from('manutencoes').insert(histInserts);

      await fetchAllFromSupabase(true);
      showToast(`Checklist Inicial salvo na nuvem! Viagem para ${destino.trim()} iniciada.`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao salvar Checklist Inicial: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ==========================================================================
  // 2. CHECKLIST DE RETORNO (CHEGADA) -> MOTORISTA ENVIA FOTOS
  // ==========================================================================
  const handleFinishTripChecklist = async ({
    tripId,
    vehicleId,
    kmRetorno,
    avariaRetorno,
    pendenciaNaoRealizada
  }) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const numericKm = Number(kmRetorno);
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const todayIso = new Date().toISOString().split('T')[0];

      const targetTrip = trips.find(t => t.id === tripId);
      const veh = vehicles.find(v => v.id === vehicleId);
      const carretaId = targetTrip?.carretaId || null;
      const carreta = carretaId ? vehicles.find(c => c.id === carretaId) : null;
      const motorista = targetTrip?.motorista || veh?.motorista || 'Motorista';
      const destino = targetTrip?.destino || 'Rota';
      const kmRodado = targetTrip ? Math.max(0, numericKm - targetTrip.kmSaida) : 0;

      const fotoRetornoUrl = avariaRetorno?.foto
        ? await uploadPhotoToSupabase(avariaRetorno.foto, 'avarias-retorno')
        : null;

      const pendenciaObj = pendenciaNaoRealizada?.houve
        ? {
            houve: true,
            item: pendenciaNaoRealizada.item,
            motivo: pendenciaNaoRealizada.motivo.trim(),
            autorizadoPor: pendenciaNaoRealizada.autorizadoPor.trim()
          }
        : null;

      const { error: tripErr } = await supabase
        .from('viagens')
        .update({
          status: 'CONCLUIDA',
          data_retorno: nowStr,
          km_retorno: numericKm,
          avaria_retorno: {
            possui: !!avariaRetorno?.possui,
            descricao: avariaRetorno?.descricao?.trim() || '',
            foto: fotoRetornoUrl
          },
          pendencia_nao_realizada: pendenciaObj
        })
        .eq('id', tripId);
      if (tripErr) throw tripErr;

      const problemasRetorno = [];
      if (avariaRetorno?.possui && avariaRetorno?.descricao) {
        problemasRetorno.push({
          item: 'Avaria no Retorno',
          descricao: avariaRetorno.descricao,
          impedeViagem: false
        });
      }
      if (pendenciaObj) {
        problemasRetorno.push({
          item: `Não realizado: ${pendenciaObj.item}`,
          descricao: `${pendenciaObj.motivo} (Autorizado por: ${pendenciaObj.autorizadoPor})`,
          impedeViagem: false
        });
      }

      const statusChecklist = problemasRetorno.length > 0 ? 'AVARIA' : 'OK';

      await supabase
        .from('veiculos')
        .update({
          km_atual: Math.max(veh?.kmAtual || 0, numericKm),
          ultimo_checklist: {
            data: nowStr,
            motorista,
            status: statusChecklist,
            itensComProblema: problemasRetorno
          }
        })
        .eq('id', vehicleId);

      if (carreta) {
        await supabase
          .from('veiculos')
          .update({
            km_atual: Math.max(carreta.kmAtual, numericKm),
            ultimo_checklist: {
              data: nowStr,
              motorista,
              status: statusChecklist,
              itensComProblema: problemasRetorno
            }
          })
          .eq('id', carreta.id);
      }

      const resumoNaoFeito = pendenciaObj
        ? ` PENDÊNCIA NÃO REALIZADA: ${pendenciaObj.item} — Motivo: ${pendenciaObj.motivo} (Autorizado por: ${pendenciaObj.autorizadoPor}).`
        : '';
      const resumoAvaria = avariaRetorno?.possui
        ? ` Avaria no retorno: ${avariaRetorno.descricao}.`
        : ' Sem novas avarias no retorno.';

      const descHist = `[CHECKLIST RETORNO • CHEGADA] Retorno de ${destino} por ${motorista} (${kmRodado.toLocaleString(
        'pt-BR'
      )} km rodados).${resumoAvaria}${resumoNaoFeito}`;

      const histInserts = [
        {
          vehicle_id: vehicleId,
          tipo: 'Checklist de Retorno',
          data: todayIso,
          km: numericKm,
          descricao: descHist,
          oficina: `Retorno de ${destino}`,
          custo: 0,
          foto_etiqueta: fotoRetornoUrl
        }
      ];

      if (carreta) {
        histInserts.push({
          vehicle_id: carreta.id,
          tipo: 'Checklist de Retorno',
          data: todayIso,
          km: numericKm,
          descricao: `[RETORNO ENGATE] Cavalo ${veh?.placa} • Motorista ${motorista} • Destino: ${destino}.${resumoAvaria}${resumoNaoFeito}`,
          oficina: `Cavalo: ${veh?.placa}`,
          custo: 0,
          foto_etiqueta: fotoRetornoUrl
        });
      }

      await supabase.from('manutencoes').insert(histInserts);

      await fetchAllFromSupabase(true);
      showToast(
        `Checklist de Retorno salvo na nuvem! KM atualizado para ${numericKm.toLocaleString('pt-BR')} km.`
      );
    } catch (err) {
      console.error(err);
      showToast('Erro ao salvar Checklist de Retorno: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ==========================================================================
  // 3. OCORRÊNCIAS EM ROTA -> MOTORISTA ENVIA FOTOS
  // ==========================================================================
  const handleAddOccurrence = async (newOcc) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const veh = vehicles.find(v => v.id === newOcc.vehicleId);
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const todayIso = new Date().toISOString().split('T')[0];

      const fotoUrl = newOcc.fotoAvaria
        ? await uploadPhotoToSupabase(newOcc.fotoAvaria, 'ocorrencias')
        : null;

      const kmNum = Number(newOcc.km) || veh?.kmAtual || 0;
      const motoristaNome = newOcc.motorista || veh?.motorista || 'Motorista';

      const { error } = await supabase.from('ocorrencias').insert({
        vehicle_id: newOcc.vehicleId,
        placa: veh?.placa || '',
        motorista: motoristaNome,
        categoria_ocorrencia: newOcc.categoriaOcorrencia,
        descricao: newOcc.descricao,
        km: kmNum,
        data_abertura: nowStr,
        status: 'ABERTA',
        foto_avaria: fotoUrl
      });
      if (error) throw error;

      await supabase.from('manutencoes').insert({
        vehicle_id: newOcc.vehicleId,
        tipo: 'Ocorrência em Rota',
        data: todayIso,
        km: kmNum,
        descricao: `[ABERTA] ${newOcc.categoriaOcorrencia}: ${newOcc.descricao} (Por ${motoristaNome})`,
        oficina: 'Relato em Rota',
        custo: 0,
        foto_etiqueta: fotoUrl
      });

      await fetchAllFromSupabase(true);
      showToast('Ocorrência salva na nuvem e notificada ao Líder!', 'info');
    } catch (err) {
      console.error(err);
      showToast('Erro ao registrar ocorrência: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleResolveOccurrence = async ({
    occurrenceId,
    observacaoResolucao,
    fotoRecibo,
    modo
  }) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const todayIso = new Date().toISOString().split('T')[0];

      const target = occurrences.find(o => o.id === occurrenceId);
      if (!target) return;

      const fotoReciboUrl = fotoRecibo
        ? await uploadPhotoToSupabase(fotoRecibo, 'recibos')
        : target.fotoRecibo;

      const novoStatus = modo === 'OFICINA' ? 'SANADA_OFICINA' : 'SANADA_ROTA';

      const { error } = await supabase
        .from('ocorrencias')
        .update({
          status: novoStatus,
          data_resolucao: nowStr,
          observacao_resolucao: observacaoResolucao || 'Resolvido.',
          foto_recibo: fotoReciboUrl
        })
        .eq('id', occurrenceId);
      if (error) throw error;

      await supabase.from('manutencoes').insert({
        vehicle_id: target.vehicleId,
        tipo: 'Ocorrência em Rota',
        data: todayIso,
        km: target.km,
        descricao: `[${
          novoStatus === 'SANADA_ROTA' ? 'SANADA EM ROTA' : 'SANADA NA OFICINA'
        }] ${target.categoriaOcorrencia}: ${observacaoResolucao || 'Concluído.'}`,
        oficina: novoStatus === 'SANADA_ROTA' ? 'Solução em Rota' : 'Oficina Interna',
        custo: 0,
        foto_etiqueta: fotoReciboUrl
      });

      await fetchAllFromSupabase(true);
      showToast(
        novoStatus === 'SANADA_ROTA'
          ? 'Ocorrência marcada como SANADA EM ROTA!'
          : 'Ocorrência baixada pela liderança!'
      );
    } catch (err) {
      console.error(err);
      showToast('Erro ao baixar ocorrência: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ==========================================================================
  // 4. REGISTRAR MANUTENÇÃO / ALINHAMENTO / REVISÃO
  // ==========================================================================
  const handleRegisterMaintenance = async ({
    vehicleId,
    tipo,
    data,
    km,
    descricao,
    oficina,
    custo,
    detalhesPneu,
    limparAvariaChecklist,
    fotoKm,
    fotoEtiqueta
  }) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const numericKm = Number(km) || 0;
      const numericCusto = Number(custo) || 0;
      const veh = vehicles.find(v => v.id === vehicleId);
      if (!veh) return;

      const fotoKmUrl = fotoKm ? await uploadPhotoToSupabase(fotoKm, 'hodometros') : null;
      const fotoEtiquetaUrl = fotoEtiqueta
        ? await uploadPhotoToSupabase(fotoEtiqueta, 'etiquetas')
        : null;

      const updatedKm = Math.max(veh.kmAtual, numericKm);
      let updatedKmOleo = veh.kmUltimaTrocaOleo;
      let updatedProximaEtapa = veh.proximaEtapaAlinhamento;
      let updatedKmBaseAlinhamento = veh.kmBaseAlinhamento;

      if (tipo === 'Troca de Óleo') {
        updatedKmOleo = numericKm;
      } else if (tipo === 'Alinhamento e Balanceamento Completo') {
        updatedKmBaseAlinhamento = numericKm;
        updatedProximaEtapa = 'REVISAO';
      } else if (
        tipo === 'Revisão de Alinhamento' ||
        tipo === 'Revisão de Alinhamento (Não Realizada)'
      ) {
        updatedKmBaseAlinhamento = numericKm;
        updatedProximaEtapa = 'COMPLETO';
      }

      const { error: vehErr } = await supabase
        .from('veiculos')
        .update({
          km_atual: updatedKm,
          km_ultima_troca_oleo: updatedKmOleo,
          proxima_etapa_alinhamento: updatedProximaEtapa,
          km_base_alinhamento: updatedKmBaseAlinhamento,
          ultimo_checklist: limparAvariaChecklist
            ? { ...veh.ultimoChecklist, status: 'OK', itensComProblema: [] }
            : veh.ultimoChecklist
        })
        .eq('id', vehicleId);
      if (vehErr) throw vehErr;

      const { error: histErr } = await supabase.from('manutencoes').insert({
        vehicle_id: vehicleId,
        tipo,
        data: data || new Date().toISOString().split('T')[0],
        km: numericKm,
        descricao,
        oficina: oficina || 'Oficina / Posto',
        custo: numericCusto,
        detalhes_pneu: detalhesPneu || null,
        foto_km: fotoKmUrl,
        foto_etiqueta: fotoEtiquetaUrl
      });
      if (histErr) throw histErr;

      setSelectedVehicleForMaint(null);
      await fetchAllFromSupabase(true);
      showToast(`${tipo} salvo na nuvem com sucesso!`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao salvar manutenção: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ==========================================================================
  // 5. CADASTRAR NOVO VEÍCULO -> SALVA NO SUPABASE
  // ==========================================================================
  const handleAddVehicle = async (newVehData) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const nowStr = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const kmNum = Number(newVehData.kmAtual) || 0;

      const { error } = await supabase.from('veiculos').insert({
        placa: newVehData.placa,
        modelo: newVehData.modelo,
        categoria: newVehData.categoria,
        unidade: newVehData.unidade || 'Matriz - Matão',
        prestadora_alinhamento: newVehData.prestadoraAlinhamento || 'RECAPEX',
        motorista_atual: newVehData.motorista,
        km_atual: kmNum,
        intervalo_oleo: newVehData.categoria === 'Carreta / Implemento' ? 0 : 20000,
        km_ultima_troca_oleo:
          newVehData.categoria === 'Carreta / Implemento'
            ? 0
            : Number(newVehData.kmUltimaTrocaOleo) || kmNum,
        proxima_etapa_alinhamento: newVehData.proximaEtapaAlinhamento || 'COMPLETO',
        km_base_alinhamento: Number(newVehData.kmBaseAlinhamento) || kmNum,
        intervalo_alinhamento_etapa: 10000,
        carreta_vinculada_id: newVehData.carretaVinculadaId || null,
        ultimo_checklist: {
          data: nowStr,
          motorista: newVehData.motorista,
          status: 'OK',
          itensComProblema: []
        }
      });
      if (error) throw error;

      setIsNewVehicleModalOpen(false);
      await fetchAllFromSupabase(true);
      showToast(`Veículo ${newVehData.placa} cadastrado na nuvem!`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao cadastrar veículo: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ==========================================================================
  // 6. CADASTRAR NOVO MOTORISTA (RH) -> SALVA NO SUPABASE
  // ==========================================================================
  const handleAddDriver = async (newDriverData) => {
    if (isSyncing) return;
    const codeClean = newDriverData.codigoEmpresa.trim().toUpperCase();
    const alreadyExists = drivers.some(d => d.codigoEmpresa.toUpperCase() === codeClean);
    if (alreadyExists) {
      showToast(`Já existe um motorista com o código RH "${codeClean}".`, 'error');
      return;
    }

    setIsSyncing(true);
    try {
      const { error } = await supabase.from('motoristas').insert({
        codigo_empresa: codeClean,
        nome: newDriverData.nome.trim(),
        cnh_numero: newDriverData.cnhNumero.trim(),
        cnh_categoria: newDriverData.cnhCategoria || 'E',
        unidade: newDriverData.unidade || 'Matriz - Matão',
        senha: newDriverData.senha.trim() || '123',
        ativo: true
      });
      if (error) throw error;

      setIsNewDriverModalOpen(false);
      await fetchAllFromSupabase(true);
      showToast(`Motorista ${newDriverData.nome.trim()} (Cód. RH ${codeClean}) salvo na nuvem!`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao cadastrar motorista: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col">
      {/* BARRA SUPERIOR */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg shadow-inner">
              <Truck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight leading-none">
                  FrotaControl <span className="text-amber-400">Pro</span>
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700/70">
                  <Cloud className="w-3 h-3" />
                  <span>Nuvem Ativa</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Sincronizado em Tempo Real • Óleo 20k e Alinhamento 10k/10k
              </p>
            </div>
          </div>

          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 w-full sm:w-auto justify-center">
            <button
              onClick={() => setActiveMode('leader')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all flex-1 sm:flex-initial justify-center ${
                activeMode === 'leader'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Painel do Líder</span>
              {(activeAlertsLeader.length > 0 || openOccurrences.length > 0) && (
                <span
                  className={`ml-1 px-1.5 py-0.5 text-xs rounded-full font-bold ${
                    activeMode === 'leader'
                      ? 'bg-slate-900 text-amber-400'
                      : 'bg-red-500 text-white'
                  }`}
                >
                  {activeAlertsLeader.length + openOccurrences.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveMode('driver')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all flex-1 sm:flex-initial justify-center ${
                activeMode === 'driver'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>App do Motorista</span>
            </button>
          </div>

          <button
            onClick={() => {
              fetchAllFromSupabase(true);
              showToast('Dados atualizados da nuvem!', 'info');
            }}
            disabled={isSyncing}
            title="Sincronizar agora com o banco de dados"
            className="hidden lg:flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 px-3 py-2 rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-amber-400' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Atualizar'}</span>
          </button>
        </div>
      </header>

      {/* TOAST DE FEEDBACK */}
      {toast && (
        <div className="fixed bottom-16 sm:bottom-5 right-5 z-50 max-w-md">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : toast.type === 'info'
                ? 'bg-slate-800 text-white border-slate-700'
                : 'bg-emerald-600 text-white border-emerald-700'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              Conectando ao banco de dados Supabase...
            </p>
          </div>
        ) : activeMode === 'leader' ? (
          <LeaderDashboard
            vehicles={vehicles}
            filteredVehicles={filteredVehicles}
            drivers={drivers}
            leaderSection={leaderSection}
            setLeaderSection={setLeaderSection}
            kpis={kpis}
            activeAlerts={activeAlertsLeader}
            occurrences={occurrences}
            trips={trips}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            filterUnit={filterUnit}
            setFilterUnit={setFilterUnit}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isSyncing={isSyncing}
            onOpenHistory={(v, tab = 'manutencoes') => {
              setSelectedVehicleForHistory(v);
              setHistoryInitialTab(tab);
              setHistoryFilterType('Todos');
            }}
            onOpenMaint={v => setSelectedVehicleForMaint(v)}
            onOpenNewVehicle={() => setIsNewVehicleModalOpen(true)}
            onOpenNewDriver={() => setIsNewDriverModalOpen(true)}
            onResolveOccurrence={handleResolveOccurrence}
            onViewPhoto={(title, url) => setPreviewPhotoModal({ title, url })}
            onSeedInitialVehicles={handleSeedInitialVehicles}
          />
        ) : (
          <DriverMobileSimulator
            vehiclesWithHealth={vehiclesWithHealth}
            drivers={drivers}
            occurrences={occurrences}
            trips={trips}
            isSyncing={isSyncing}
            onStartTripChecklist={handleStartTripChecklist}
            onFinishTripChecklist={handleFinishTripChecklist}
            onRegisterAlignment={handleRegisterMaintenance}
            onAddOccurrence={handleAddOccurrence}
            onResolveOccurrence={handleResolveOccurrence}
            onViewPhoto={(title, url) => setPreviewPhotoModal({ title, url })}
          />
        )}
      </main>

      {/* MODAIS */}
      {selectedVehicleForHistory && (
        <VehicleHistoryModal
          vehicle={
            vehiclesWithHealth.find(v => v.id === selectedVehicleForHistory.id) ||
            selectedVehicleForHistory
          }
          allVehicles={vehicles}
          history={history.filter(h => h.vehicleId === selectedVehicleForHistory.id)}
          vehicleTrips={trips.filter(
            t =>
              t.vehicleId === selectedVehicleForHistory.id ||
              t.carretaId === selectedVehicleForHistory.id
          )}
          initialTab={historyInitialTab}
          filterType={historyFilterType}
          setFilterType={setHistoryFilterType}
          onClose={() => setSelectedVehicleForHistory(null)}
          onViewPhoto={(title, url) => setPreviewPhotoModal({ title, url })}
          onOpenMaint={() => {
            const v = selectedVehicleForHistory;
            setSelectedVehicleForHistory(null);
            setSelectedVehicleForMaint(v);
          }}
        />
      )}

      {selectedVehicleForMaint && (
        <RegisterMaintenanceModal
          vehicle={
            vehiclesWithHealth.find(v => v.id === selectedVehicleForMaint.id) ||
            selectedVehicleForMaint
          }
          isSyncing={isSyncing}
          onClose={() => setSelectedVehicleForMaint(null)}
          onSave={handleRegisterMaintenance}
        />
      )}

      {isNewVehicleModalOpen && (
        <NewVehicleModal
          carretas={vehicles.filter(v => v.categoria === 'Carreta / Implemento')}
          isSyncing={isSyncing}
          onClose={() => setIsNewVehicleModalOpen(false)}
          onSave={handleAddVehicle}
        />
      )}

      {isNewDriverModalOpen && (
        <NewDriverModal
          isSyncing={isSyncing}
          onClose={() => setIsNewDriverModalOpen(false)}
          onSave={handleAddDriver}
        />
      )}

      {previewPhotoModal && (
        <PhotoLightboxModal
          title={previewPhotoModal.title}
          url={previewPhotoModal.url}
          onClose={() => setPreviewPhotoModal(null)}
        />
      )}
    </div>
  );
}

// ============================================================================
// VISÃO 1: PAINEL DO LÍDER (PC E CELULAR)
// ============================================================================
function LeaderDashboard({
  vehicles,
  filteredVehicles,
  drivers,
  leaderSection,
  setLeaderSection,
  kpis,
  activeAlerts,
  occurrences,
  trips,
  filterCategory,
  setFilterCategory,
  filterUnit,
  setFilterUnit,
  filterStatus,
  setFilterStatus,
  searchQuery,
  setSearchQuery,
  isSyncing,
  onOpenHistory,
  onOpenMaint,
  onOpenNewVehicle,
  onOpenNewDriver,
  onResolveOccurrence,
  onViewPhoto,
  onSeedInitialVehicles
}) {
  const [showAllOccurrences, setShowAllOccurrences] = useState(false);

  const displayedOccurrences = showAllOccurrences
    ? occurrences
    : occurrences.filter(o => o.status === 'ABERTA');

  const inTransitVehiclesCount = useMemo(
    () =>
      vehicles.filter(v =>
        trips.some(
          t => t.status === 'EM_VIAGEM' && (t.vehicleId === v.id || t.carretaId === v.id)
        )
      ).length,
    [vehicles, trips]
  );

  const availableUnits = useMemo(() => {
    const mapByKey = new Map();
    vehicles.forEach(v => {
      const label = (v.unidade || 'Matriz - Matão').trim();
      const key = label.toLowerCase();
      if (!mapByKey.has(key)) mapByKey.set(key, label);
    });
    return ['Todas', ...Array.from(mapByKey.values())];
  }, [vehicles]);

  return (
    <div className="space-y-5 pb-20 sm:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Painel de Controle da Frota (Líder)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Dados sincronizados no Supabase • Óleo 20k e Alinhamento 10k/10k.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewDriver}
            className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition"
          >
            <UserPlus className="w-4 h-4 text-indigo-200 shrink-0" />
            <span>+ Motorista</span>
          </button>
          <button
            onClick={onOpenNewVehicle}
            className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4 text-amber-400 shrink-0" />
            <span>+ Veículo</span>
          </button>
        </div>
      </div>

      {/* Navegação Frota vs Motoristas */}
      <div className="grid grid-cols-2 sm:flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs sm:w-fit">
        <button
          onClick={() => setLeaderSection('frota')}
          className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
            leaderSection === 'frota'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Truck className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">Frota ({vehicles.length})</span>
        </button>

        <button
          onClick={() => setLeaderSection('motoristas')}
          className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
            leaderSection === 'motoristas'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <IdCard className="w-4 h-4 shrink-0" />
          <span className="truncate">Motoristas ({drivers.length})</span>
        </button>
      </div>

      {leaderSection === 'motoristas' ? (
        <DriversManagementView
          drivers={drivers}
          trips={trips}
          onOpenNewDriver={onOpenNewDriver}
        />
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => setFilterStatus('TODOS')}
              className={`text-left p-3.5 rounded-2xl border transition-all bg-white ${
                filterStatus === 'TODOS'
                  ? 'ring-2 ring-slate-900 border-slate-900 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Total Frota
                </span>
                <div className="p-1.5 bg-slate-100 rounded-lg text-slate-700">
                  <Truck className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {kpis.total}
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold">
                  {kpis.verdes} em dia
                </span>
              </div>
            </button>

            <button
              onClick={() => setFilterStatus('AMARELO')}
              className={`text-left p-3.5 rounded-2xl border transition-all bg-white ${
                filterStatus === 'AMARELO'
                  ? 'ring-2 ring-amber-500 border-amber-500 shadow-sm'
                  : 'border-slate-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Atenção
                </span>
                <div className="p-1.5 bg-amber-50 rounded-lg text-amber-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-extrabold text-amber-600">
                  {kpis.amarelos}
                </span>
                <span className="text-[11px] text-slate-500">próximos</span>
              </div>
            </button>

            <button
              onClick={() => setFilterStatus('VERMELHO')}
              className={`text-left p-3.5 rounded-2xl border transition-all bg-white ${
                filterStatus === 'VERMELHO'
                  ? 'ring-2 ring-red-600 border-red-600 shadow-sm'
                  : 'border-slate-200 hover:border-red-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-red-700">
                  Vencidos
                </span>
                <div className="p-1.5 bg-red-50 rounded-lg text-red-600">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-extrabold text-red-600">
                  {kpis.vermelhos}
                </span>
                <span className="text-[11px] text-slate-500">críticos</span>
              </div>
            </button>

            <button
              onClick={() =>
                setFilterStatus(prev => (prev === 'EM_VIAGEM' ? 'TODOS' : 'EM_VIAGEM'))
              }
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                filterStatus === 'EM_VIAGEM'
                  ? 'ring-2 ring-blue-600 border-blue-600 bg-blue-50 shadow-sm'
                  : 'border-indigo-200 bg-indigo-50/40 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-800">
                  Em Viagem
                </span>
                <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-700">
                  <Navigation className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-extrabold text-indigo-900">
                  {inTransitVehiclesCount}
                </span>
                <span className="text-[11px] text-indigo-700 truncate">
                  {filterStatus === 'EM_VIAGEM'
                    ? 'ativo'
                    : `em rota • ${kpis.ocorrenciasAbertas} ocorr.`}
                </span>
              </div>
            </button>
          </div>

          {/* Lembretes Preventivos */}
          {activeAlerts.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Bell className="w-4 h-4 text-red-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-900">
                  Lembretes de Manutenção Preventiva ({activeAlerts.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activeAlerts.map((alerta, idx) => {
                  const vObj = vehicles.find(v => v.id === alerta.vehicleId);
                  return (
                    <div
                      key={idx}
                      onClick={() => vObj && onOpenMaint(vObj)}
                      className={`cursor-pointer flex items-start justify-between gap-2 p-3 rounded-xl border transition hover:shadow-sm ${
                        alerta.status === 'VERMELHO'
                          ? 'bg-red-50/80 border-red-200 text-red-950'
                          : 'bg-amber-50/80 border-amber-200 text-amber-950'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                              alerta.status === 'VERMELHO'
                                ? 'bg-red-600 text-white'
                                : 'bg-amber-500 text-slate-950'
                            }`}
                          >
                            {alerta.placa}
                          </span>
                          <span className="text-xs font-medium text-slate-600 truncate">
                            {alerta.motorista}
                          </span>
                        </div>
                        <p className="text-xs font-semibold mt-1.5 leading-snug">{alerta.motivo}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 shrink-0 mt-1 opacity-60" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ocorrências */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Ocorrências de Rota & Comprovantes ({displayedOccurrences.length})
                </h3>
              </div>
              <button
                onClick={() => setShowAllOccurrences(prev => !prev)}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                {showAllOccurrences
                  ? 'Mostrar apenas em aberto'
                  : `Ver histórico completo (${occurrences.length})`}
              </button>
            </div>

            {displayedOccurrences.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                Nenhuma ocorrência em aberto no momento.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayedOccurrences.map(occ => (
                  <div
                    key={occ.id}
                    className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between gap-2.5 ${
                      occ.status === 'ABERTA'
                        ? 'bg-amber-50/50 border-amber-200'
                        : 'bg-emerald-50/40 border-emerald-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold bg-slate-900 text-white px-2 py-0.5 rounded">
                            {occ.placa}
                          </span>
                          <span className="font-bold text-slate-800">
                            {occ.categoriaOcorrencia}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            occ.status === 'ABERTA'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {occ.status === 'ABERTA'
                            ? 'Pendente'
                            : occ.status === 'SANADA_ROTA'
                            ? 'Sanada em Rota'
                            : 'Sanada na Oficina'}
                        </span>
                      </div>

                      <p className="text-slate-700 mt-1.5 font-medium">{occ.descricao}</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Motorista: <strong>{occ.motorista}</strong> •{' '}
                        {occ.km.toLocaleString('pt-BR')} km • {occ.dataAbertura}
                      </p>

                      {occ.status !== 'ABERTA' && (
                        <div className="mt-2 p-2 rounded-lg bg-white border border-emerald-200 text-emerald-900">
                          <strong>Resolução ({occ.dataResolucao}):</strong> {occ.observacaoResolucao}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                      <div className="flex items-center gap-2">
                        {occ.fotoAvaria && (
                          <button
                            onClick={() =>
                              onViewPhoto(`Foto Avaria (Motorista) - ${occ.placa}`, occ.fotoAvaria)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                            <span>Ver Foto Avaria</span>
                          </button>
                        )}
                        {occ.fotoRecibo && (
                          <button
                            onClick={() =>
                              onViewPhoto(
                                `Recibo / Comprovante (Motorista) - ${occ.placa}`,
                                occ.fotoRecibo
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 font-semibold"
                          >
                            <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Ver Recibo/OS</span>
                          </button>
                        )}
                      </div>

                      {occ.status === 'ABERTA' && (
                        <button
                          disabled={isSyncing}
                          onClick={() =>
                            onResolveOccurrence({
                              occurrenceId: occ.id,
                              observacaoResolucao: 'Reparado pela equipe interna da oficina.',
                              fotoRecibo: null,
                              modo: 'OFICINA'
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold"
                        >
                          Dar Baixa (Oficina Interna)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Filtros */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-slate-400 mr-1 shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                  Unidade:
                </span>
                {availableUnits.map(u => {
                  const unitCount =
                    u === 'Todas'
                      ? vehicles.length
                      : vehicles.filter(
                          v =>
                            (v.unidade || 'Matriz - Matão').trim().toLowerCase() ===
                            u.trim().toLowerCase()
                        ).length;
                  return (
                    <button
                      key={u}
                      onClick={() => setFilterUnit(u)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                        filterUnit === u
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{u === 'Todas' ? 'Todas as Unidades' : u}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                          filterUnit === u
                            ? 'bg-blue-800 text-white'
                            : 'bg-white text-slate-600'
                        }`}
                      >
                        {unitCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filterStatus === 'EM_VIAGEM' && (
                <button
                  onClick={() => setFilterStatus('TODOS')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-100 text-blue-900 text-xs font-extrabold hover:bg-blue-200 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Mostrando apenas Em Viagem</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      filterCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar placa, modelo, motorista..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Grid de Veículos */}
          {filteredVehicles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <Truck className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-slate-700 font-bold text-sm">
                {vehicles.length === 0
                  ? 'Seu banco de dados Supabase ainda não tem veículos cadastrados.'
                  : 'Nenhum veículo encontrado com os filtros atuais.'}
              </p>
              {vehicles.length === 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={onOpenNewVehicle}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    + Cadastrar Meu Primeiro Veículo
                  </button>
                  <button
                    disabled={isSyncing}
                    onClick={onSeedInitialVehicles}
                    className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold disabled:opacity-50"
                  >
                    Inserir 3 Veículos de Teste na Nuvem
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredVehicles.map(vehicle => {
                const carreta = vehicle.carretaVinculadaId
                  ? vehicles.find(c => c.id === vehicle.carretaVinculadaId)
                  : null;
                const vehOccs = occurrences.filter(
                  o => o.vehicleId === vehicle.id && o.status === 'ABERTA'
                );

                return (
                  <VehicleFleetCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    carreta={carreta}
                    openOccurrencesCount={vehOccs.length}
                    onOpenHistory={() => onOpenHistory(vehicle, 'manutencoes')}
                    onOpenUsageHistory={() => onOpenHistory(vehicle, 'uso')}
                    onOpenMaint={() => onOpenMaint(vehicle)}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Barra Inferior Fixa no Celular do Líder */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-900 text-white px-2 py-2 border-t border-slate-800 grid grid-cols-4 gap-1 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setLeaderSection('frota');
            setFilterStatus('TODOS');
          }}
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold ${
            leaderSection === 'frota' && filterStatus !== 'EM_VIAGEM'
              ? 'text-amber-400 bg-slate-800'
              : 'text-slate-400'
          }`}
        >
          <Truck className="w-4 h-4 mb-0.5" />
          <span>Frota</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setLeaderSection('frota');
            setFilterStatus('EM_VIAGEM');
          }}
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold ${
            leaderSection === 'frota' && filterStatus === 'EM_VIAGEM'
              ? 'text-blue-400 bg-slate-800'
              : 'text-slate-400'
          }`}
        >
          <Navigation className="w-4 h-4 mb-0.5" />
          <span>Em Rota</span>
        </button>

        <button
          type="button"
          onClick={() => setLeaderSection('motoristas')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold ${
            leaderSection === 'motoristas'
              ? 'text-indigo-400 bg-slate-800'
              : 'text-slate-400'
          }`}
        >
          <IdCard className="w-4 h-4 mb-0.5" />
          <span>Motoristas</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewVehicle}
          className="flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold text-emerald-400"
        >
          <Plus className="w-4 h-4 mb-0.5" />
          <span>+ Veículo</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-TELA DO LÍDER: MOTORISTAS (RH)
// ============================================================================
function DriversManagementView({ drivers, trips, onOpenNewDriver }) {
  const [driverSearch, setDriverSearch] = useState('');

  const filteredDrivers = drivers.filter(d => {
    const q = driverSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      d.nome.toLowerCase().includes(q) ||
      d.codigoEmpresa.toLowerCase().includes(q) ||
      d.cnhNumero.toLowerCase().includes(q) ||
      (d.unidade || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Cadastro de Motoristas (RH) & Histórico de Rodízio
          </h3>
          <p className="text-xs text-slate-500">
            Controle de Código da Empresa (RH), CNH e histórico de veículos conduzidos.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={driverSearch}
              onChange={e => setDriverSearch(e.target.value)}
              placeholder="Buscar código RH, nome ou CNH..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <button
            type="button"
            onClick={onOpenNewDriver}
            className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-2xs"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Motorista</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDrivers.map(driver => {
          const driverTrips = trips.filter(
            t => t.motorista.toLowerCase().trim() === driver.nome.toLowerCase().trim()
          );
          const activeTrip = driverTrips.find(t => t.status === 'EM_VIAGEM');

          return (
            <div
              key={driver.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-extrabold bg-indigo-600 text-white px-2.5 py-0.5 rounded">
                        RH #{driver.codigoEmpresa}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {driver.unidade || 'Matriz - Matão'}
                      </span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900 mt-1.5">
                      {driver.nome}
                    </h4>
                  </div>

                  {activeTrip ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                      <Navigation className="w-3 h-3" />
                      <span>Em Viagem ({activeTrip.placaVeiculo})</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Disponível</span>
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Nº Registro CNH
                    </span>
                    <strong className="font-mono text-slate-800">{driver.cnhNumero}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Categoria / Senha App
                    </span>
                    <strong className="text-slate-800">
                      Cat. {driver.cnhCategoria} • Senha: {driver.senha}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 block">
                  Histórico de Rodízio ({driverTrips.length} viagens):
                </span>

                {driverTrips.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Nenhuma viagem registrada ainda.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {driverTrips.map(t => (
                      <div
                        key={t.id}
                        className="text-[11px] bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-extrabold text-slate-900">
                            {t.placaVeiculo}
                            {t.placaCarreta ? ` + ${t.placaCarreta}` : ''}
                          </span>
                          <span className="text-slate-600 block truncate">
                            Destino: {t.destino}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {t.dataSaida.split(' ')[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// CARD INDIVIDUAL DE VEÍCULO NO PAINEL DO LÍDER
// ============================================================================
function VehicleFleetCard({
  vehicle,
  carreta,
  openOccurrencesCount,
  onOpenHistory,
  onOpenUsageHistory,
  onOpenMaint
}) {
  const { health, activeTrip, lastCompletedTrip } = vehicle;

  const statusConfig = {
    VERDE: {
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      badgeText: 'Em Dia',
      borderTop: 'border-t-emerald-500'
    },
    AMARELO: {
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
      badgeText: 'Atenção Preventiva',
      borderTop: 'border-t-amber-500'
    },
    VERMELHO: {
      badgeBg: 'bg-red-100 text-red-800 border-red-300',
      badgeText: 'Pendência Crítica',
      borderTop: 'border-t-red-600'
    }
  }[health.statusGeral];

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200 border-t-4 ${statusConfig.borderTop} shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-extrabold text-base sm:text-lg bg-slate-900 text-white px-2.5 py-0.5 rounded-lg tracking-wider">
                {vehicle.placa}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {vehicle.categoria}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                {vehicle.unidade || 'Matriz - Matão'}
              </span>
            </div>
            <h3 className="font-bold text-slate-900 mt-1.5 text-sm sm:text-base">
              {vehicle.modelo}
            </h3>
            <p className="text-xs text-slate-500">
              Motorista atual: <strong className="text-slate-700">{vehicle.motorista}</strong> •
              Alinhamento: <strong>{vehicle.prestadoraAlinhamento || 'RECAPEX'}</strong>
            </p>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${statusConfig.badgeBg}`}
          >
            {statusConfig.badgeText}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {activeTrip ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-blue-600 text-white px-2.5 py-1 rounded-lg">
              <Navigation className="w-3.5 h-3.5" />
              <span>Em Viagem → {activeTrip.destino}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>
                No Pátio
                {lastCompletedTrip ? ` (Último destino: ${lastCompletedTrip.destino})` : ''}
              </span>
            </span>
          )}

          {openOccurrencesCount > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-lg">
              <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
              <span>{openOccurrencesCount} ocorrência(s) em aberto</span>
            </span>
          )}
        </div>

        {lastCompletedTrip?.pendenciaNaoRealizada?.houve && !activeTrip && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950">
            <span className="font-extrabold block">
              Não realizado no último retorno: {lastCompletedTrip.pendenciaNaoRealizada.item}
            </span>
            <span className="text-[11px] block">
              Motivo: {lastCompletedTrip.pendenciaNaoRealizada.motivo} •{' '}
              <strong>
                Autorizado por: {lastCompletedTrip.pendenciaNaoRealizada.autorizadoPor}
              </strong>
            </span>
          </div>
        )}

        {carreta && (
          <div className="mt-2.5 flex items-center gap-2 text-xs bg-indigo-50/80 text-indigo-900 px-3 py-1.5 rounded-xl border border-indigo-100">
            <LinkIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>
              Carreta engatada: <strong>{carreta.placa}</strong> ({carreta.modelo})
            </span>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/80">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Gauge className="w-4 h-4 text-slate-500" />
            <span>Hodômetro Atual:</span>
          </div>
          <span className="font-mono font-extrabold text-sm text-slate-900">
            {vehicle.kmAtual.toLocaleString('pt-BR')} km
          </span>
        </div>

        <div className="mt-3 space-y-3">
          {health.kmRestanteOleo !== null && (
            <MaintenanceProgressBar
              icon={<Droplet className="w-3.5 h-3.5 text-amber-600" />}
              label="[Interno] Troca de Óleo (20k)"
              intervalo={vehicle.intervaloOleo}
              kmRestante={health.kmRestanteOleo}
              kmProximo={vehicle.kmUltimaTrocaOleo + vehicle.intervaloOleo}
              warningThreshold={2000}
            />
          )}

          <MaintenanceProgressBar
            icon={<Compass className="w-3.5 h-3.5 text-blue-600" />}
            label={`[${vehicle.prestadoraAlinhamento || 'RECAPEX'}] ${health.etapaAtualLabel}`}
            intervalo={vehicle.intervaloAlinhamentoEtapa || 10000}
            kmRestante={health.kmRestanteAlinhamento}
            kmProximo={health.kmMetaAlinhamento}
            warningThreshold={1500}
          />
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 text-xs">
          {health.temAvariaChecklist ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-red-900">
              <div className="flex items-center gap-1.5 font-bold">
                <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Avaria no Checklist ({vehicle.ultimoChecklist.data}):</span>
              </div>
              <ul className="mt-1 space-y-0.5 pl-5 list-disc text-[11px]">
                {vehicle.ultimoChecklist.itensComProblema.map((p, i) => (
                  <li key={i}>
                    <strong>{p.item}:</strong> {p.descricao}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-center justify-between text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Checklist OK
              </span>
              <span>{vehicle.ultimoChecklist?.data}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        <button
          onClick={onOpenUsageHistory}
          className="flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-950 text-xs font-bold transition"
        >
          <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="truncate">Uso & Viagens</span>
        </button>

        <button
          onClick={onOpenHistory}
          className="flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
        >
          <History className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">Prontuário</span>
        </button>

        <button
          onClick={onOpenMaint}
          className="flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
        >
          <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">Dar Baixa</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: CADASTRAR NOVO MOTORISTA
// ============================================================================
function NewDriverModal({ isSyncing, onClose, onSave }) {
  const [codigoEmpresa, setCodigoEmpresa] = useState('');
  const [nome, setNome] = useState('');
  const [cnhNumero, setCnhNumero] = useState('');
  const [cnhCategoria, setCnhCategoria] = useState('E');
  const [unidade, setUnidade] = useState('Matriz - Matão');
  const [senha, setSenha] = useState('123');

  const handleSubmit = e => {
    e.preventDefault();
    if (!codigoEmpresa.trim() || !nome.trim() || !cnhNumero.trim()) return;
    onSave({
      codigoEmpresa,
      nome,
      cnhNumero,
      cnhCategoria,
      unidade,
      senha
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-indigo-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IdCard className="w-5 h-5 text-indigo-300" />
            <h3 className="font-bold text-base">Cadastrar Motorista (RH)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-indigo-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Código da Empresa (RH) *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: 1099"
                value={codigoEmpresa}
                onChange={e => setCodigoEmpresa(e.target.value)}
                className="w-full px-3 py-2 bg-indigo-50/60 border border-indigo-200 rounded-xl text-sm font-mono font-extrabold uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Senha de Acesso App *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: 123"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nome Completo do Motorista *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: João Paulo Ferreira"
              value={nome}
              onChange={e => setNome(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Número da CNH *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: 08192837465"
                value={cnhNumero}
                onChange={e => setCnhNumero(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Categoria *
              </label>
              <select
                value={cnhCategoria}
                onChange={e => setCnhCategoria(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
              >
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="E">E</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Unidade Base</label>
            <input
              type="text"
              value={unidade}
              onChange={e => setUnidade(e.target.value)}
              placeholder="Ex: Matriz - Matão"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSyncing}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold"
            >
              {isSyncing ? 'Salvando...' : 'Salvar Motorista'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// BARRA DE PROGRESSO PREVENTIVA
// ============================================================================
function MaintenanceProgressBar({
  icon,
  label,
  intervalo,
  kmRestante,
  kmProximo,
  warningThreshold
}) {
  const safeInterval = intervalo > 0 ? intervalo : 10000;
  const kmRodadosNoCiclo = safeInterval - kmRestante;
  const percent = Math.max(0, Math.min(100, Math.round((kmRodadosNoCiclo / safeInterval) * 100)));

  const isOverdue = kmRestante <= 0;
  const isWarning = !isOverdue && kmRestante <= warningThreshold;

  const barColor = isOverdue
    ? 'bg-red-600'
    : isWarning
    ? 'bg-amber-500'
    : 'bg-emerald-600';

  const textColor = isOverdue
    ? 'text-red-700'
    : isWarning
    ? 'text-amber-700'
    : 'text-emerald-700';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="flex items-center gap-1.5 font-bold text-slate-700 truncate">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        <span className={`font-extrabold whitespace-nowrap ${textColor}`}>
          {isOverdue
            ? `Vencido há ${Math.abs(kmRestante).toLocaleString('pt-BR')} km`
            : `Faltam ${kmRestante.toLocaleString('pt-BR')} km`}
        </span>
      </div>

      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>Ciclo: {safeInterval.toLocaleString('pt-BR')} km</span>
        <span>Meta: {kmProximo.toLocaleString('pt-BR')} km</span>
      </div>
    </div>
  );
}

// ============================================================================
// UPLOAD / CAPTURA DE COMPROVANTE FOTOGRÁFICO (EXCLUSIVO DO MOTORISTA)
// ============================================================================
function PhotoProofUploader({ label, hint, value, onChange, sampleTitle, sampleSub }) {
  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateTestPhoto = () => {
    const sample = createSamplePhotoDataUrl(
      sampleTitle || 'COMPROVANTE FOTOGRÁFICO',
      sampleSub || new Date().toLocaleDateString('pt-BR'),
      '#0f172a',
      '#38bdf8'
    );
    onChange(sample);
  };

  return (
    <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-slate-800 block">{label}</span>
          {hint && <span className="text-[11px] text-slate-500 block">{hint}</span>}
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[11px] font-bold text-red-600 hover:underline shrink-0"
          >
            Remover
          </button>
        )}
      </div>

      {value ? (
        <div className="relative rounded-lg overflow-hidden border border-emerald-300 bg-slate-950">
          <img src={value} alt={label} className="w-full h-28 object-cover" />
          <span className="absolute bottom-1.5 right-1.5 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
            <CheckCircle2 className="w-3 h-3" />
            Foto Pronta
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <label className="cursor-pointer flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold text-center transition">
            <Camera className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Câmera / Galeria</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleGenerateTestPhoto}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-[11px] font-bold transition"
          >
            <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Simular Foto</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODAL: PRONTUÁRIO E HISTÓRICO DE USO / VIAGENS
// ============================================================================
function VehicleHistoryModal({
  vehicle,
  allVehicles,
  history,
  vehicleTrips,
  initialTab = 'manutencoes',
  filterType,
  setFilterType,
  onClose,
  onViewPhoto,
  onOpenMaint
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  const historyTypes = [
    'Todos',
    'Alinhamento e Balanceamento Completo',
    'Revisão de Alinhamento',
    'Troca de Óleo',
    'Pneus',
    'Ocorrência em Rota',
    'Checklist'
  ];

  const filteredHistory = history.filter(
    h => filterType === 'Todos' || h.tipo.includes(filterType)
  );

  const totalGasto = filteredHistory.reduce((acc, item) => acc + (Number(item.custo) || 0), 0);

  const carreta = vehicle.carretaVinculadaId
    ? allVehicles.find(c => c.id === vehicle.carretaVinculadaId)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-extrabold text-lg bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded">
                {vehicle.placa}
              </span>
              <h3 className="font-bold text-lg">{vehicle.modelo}</h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Prontuário Técnico • KM Atual:{' '}
              <strong className="text-white">{vehicle.kmAtual.toLocaleString('pt-BR')} km</strong>
              {carreta && ` • Carreta vinculada: ${carreta.placa}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-800 px-6 flex items-center gap-2 border-t border-slate-700">
          <button
            onClick={() => setActiveTab('uso')}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === 'uso'
                ? 'border-amber-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Uso & Motoristas ({vehicleTrips.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('manutencoes')}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === 'manutencoes'
                ? 'border-amber-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Manutenções & Checklists ({history.length})</span>
          </button>
        </div>

        {activeTab === 'uso' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {vehicleTrips.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Navigation className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-medium">
                  Nenhuma viagem registrada para esta placa até o momento.
                </p>
              </div>
            ) : (
              vehicleTrips.map(trip => {
                const kmRodados =
                  trip.kmRetorno !== null ? Math.max(0, trip.kmRetorno - trip.kmSaida) : null;

                return (
                  <div
                    key={trip.id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      trip.status === 'EM_VIAGEM'
                        ? 'bg-blue-50/50 border-blue-300'
                        : trip.pendenciaNaoRealizada?.houve
                        ? 'bg-amber-50/40 border-amber-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                            trip.status === 'EM_VIAGEM'
                              ? 'bg-blue-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {trip.status === 'EM_VIAGEM' ? 'Em Viagem' : 'Concluída'}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-red-500" />
                          {trip.destino}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-slate-700">
                        Motorista: <span className="text-slate-950">{trip.motorista}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-white p-3 rounded-xl border border-slate-200 text-xs">
                      <div>
                        <span className="text-slate-400 block">Conjunto Utilizado:</span>
                        <strong className="text-slate-900 font-mono">
                          {trip.placaVeiculo}
                          {trip.placaCarreta ? ` + ${trip.placaCarreta}` : ' (Sem carreta)'}
                        </strong>
                      </div>

                      <div>
                        <span className="text-slate-400 block">Saída (Checklist Inicial):</span>
                        <strong className="text-slate-800">
                          {trip.kmSaida.toLocaleString('pt-BR')} km
                        </strong>
                        <span className="text-[11px] text-slate-400 block">{trip.dataSaida}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block">Retorno (Checklist Chegada):</span>
                        {trip.status === 'CONCLUIDA' ? (
                          <>
                            <strong className="text-slate-800">
                              {trip.kmRetorno.toLocaleString('pt-BR')} km
                            </strong>
                            <span className="text-[11px] text-emerald-700 font-semibold block">
                              +{kmRodados?.toLocaleString('pt-BR')} km • {trip.dataRetorno}
                            </span>
                          </>
                        ) : (
                          <span className="text-blue-700 font-semibold italic">
                            Aguardando retorno...
                          </span>
                        )}
                      </div>
                    </div>

                    {(trip.avariaSaida?.possui || trip.avariaRetorno?.possui) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {trip.avariaSaida?.possui && (
                          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl space-y-1.5">
                            <span className="font-extrabold text-amber-900 block">
                              Avaria Reportada na Saída:
                            </span>
                            <p className="text-amber-950">{trip.avariaSaida.descricao}</p>
                            {trip.avariaSaida.foto && (
                              <button
                                type="button"
                                onClick={() =>
                                  onViewPhoto(
                                    `Avaria na Saída (${trip.destino}) - ${trip.placaVeiculo}`,
                                    trip.avariaSaida.foto
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 underline"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                <span>Ver Foto da Saída</span>
                              </button>
                            )}
                          </div>
                        )}

                        {trip.avariaRetorno?.possui && (
                          <div className="bg-red-50 border border-red-200 p-3 rounded-xl space-y-1.5">
                            <span className="font-extrabold text-red-900 block">
                              Avaria Reportada no Retorno:
                            </span>
                            <p className="text-red-950">{trip.avariaRetorno.descricao}</p>
                            {trip.avariaRetorno.foto && (
                              <button
                                type="button"
                                onClick={() =>
                                  onViewPhoto(
                                    `Avaria no Retorno (${trip.destino}) - ${trip.placaVeiculo}`,
                                    trip.avariaRetorno.foto
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-red-900 underline"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                <span>Ver Foto do Retorno</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {trip.pendenciaNaoRealizada?.houve && (
                      <div className="bg-red-100/80 border border-red-300 rounded-xl p-3 text-xs text-red-950 space-y-1">
                        <div className="flex items-center gap-1.5 font-extrabold text-red-900">
                          <UserCheck className="w-4 h-4" />
                          <span>
                            Pendência Não Realizada: {trip.pendenciaNaoRealizada.item}
                          </span>
                        </div>
                        <p>
                          <strong>Motivo:</strong> {trip.pendenciaNaoRealizada.motivo}
                        </p>
                        <p className="font-bold text-red-900">
                          Autorizado por: {trip.pendenciaNaoRealizada.autorizadoPor}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
                {historyTypes.map(t => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      filterType === t
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="text-xs font-semibold text-slate-600">
                Custo filtrado:{' '}
                <span className="text-slate-900 font-bold">
                  {totalGasto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-medium">Nenhum registro encontrado.</p>
                </div>
              ) : (
                filteredHistory.map(item => (
                  <div
                    key={item.id}
                    className="relative pl-6 pb-4 border-l-2 border-slate-200 last:pb-0"
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-full absolute -left-[8px] top-1 border-2 border-white ${
                        item.tipo.includes('Alinhamento') || item.tipo.includes('Revisão')
                          ? 'bg-blue-600'
                          : item.tipo === 'Troca de Óleo'
                          ? 'bg-amber-500'
                          : item.tipo === 'Pneus'
                          ? 'bg-slate-900'
                          : 'bg-emerald-600'
                      }`}
                    />

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                            {item.tipo}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {item.data}
                          </span>
                          <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                            <Gauge className="w-3 h-3 text-slate-400" />
                            {Number(item.km).toLocaleString('pt-BR')} km
                          </span>
                        </div>

                        {item.custo > 0 && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {Number(item.custo).toLocaleString('pt-BR', {
                              style: 'currency',
                              currency: 'BRL'
                            })}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-800 font-medium">{item.descricao}</p>

                      {item.detalhesPneu && (
                        <div className="mt-2.5 bg-white p-2.5 rounded-lg border border-slate-200 text-xs grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <span className="text-slate-400 block">Posição / Eixo:</span>
                            <strong className="text-slate-800">{item.detalhesPneu.posicao}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Marca / Medida:</span>
                            <strong className="text-slate-800">
                              {item.detalhesPneu.marcaMedida}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Nº de Fogo / Série:</span>
                            <strong className="text-slate-800">
                              {item.detalhesPneu.fogo || '-'}
                            </strong>
                          </div>
                        </div>
                      )}

                      {(item.fotoKm || item.fotoEtiqueta) && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.fotoKm && (
                            <div
                              onClick={() =>
                                onViewPhoto(
                                  `Foto do Hodômetro (Motorista) - ${Number(item.km).toLocaleString(
                                    'pt-BR'
                                  )} km - ${vehicle.placa}`,
                                  item.fotoKm
                                )
                              }
                              className="cursor-pointer group bg-white p-2 rounded-xl border border-slate-200 hover:border-blue-400 transition"
                            >
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                                <span>1. Foto do Hodômetro (Motorista)</span>
                                <Eye className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <img
                                src={item.fotoKm}
                                alt="Foto KM"
                                className="w-full h-24 object-cover rounded-lg"
                              />
                            </div>
                          )}

                          {item.fotoEtiqueta && (
                            <div
                              onClick={() =>
                                onViewPhoto(
                                  `Foto Anexada pelo Motorista (${item.tipo}) - ${vehicle.placa}`,
                                  item.fotoEtiqueta
                                )
                              }
                              className="cursor-pointer group bg-white p-2 rounded-xl border border-slate-200 hover:border-blue-400 transition"
                            >
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                                <span>Foto / Etiqueta (Motorista)</span>
                                <Eye className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <img
                                src={item.fotoEtiqueta}
                                alt="Foto Etiqueta"
                                className="w-full h-24 object-cover rounded-lg"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div className="mt-2 text-[11px] text-slate-500">
                        Local / Origem: <strong>{item.oficina}</strong>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Prontuário</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              Fechar
            </button>
            <button
              onClick={onOpenMaint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Nova Manutenção</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: REGISTRAR MANUTENÇÃO PELO LÍDER
// ============================================================================
function RegisterMaintenanceModal({ vehicle, isSyncing, onClose, onSave }) {
  const isImplemento = vehicle.categoria === 'Carreta / Implemento';
  const prestadoraUnidade = vehicle.prestadoraAlinhamento || 'RECAPEX';

  const defaultTipo =
    vehicle.proximaEtapaAlinhamento === 'REVISAO'
      ? 'Revisão de Alinhamento'
      : 'Alinhamento e Balanceamento Completo';

  const [tipo, setTipo] = useState(defaultTipo);
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [km, setKm] = useState(vehicle.kmAtual);
  const [descricao, setDescricao] = useState('');
  const [oficina, setOficina] = useState(prestadoraUnidade);
  const [custo, setCusto] = useState('');
  const [limparAvariaChecklist, setLimparAvariaChecklist] = useState(
    vehicle.ultimoChecklist?.status === 'AVARIA'
  );

  const [posicaoPneu, setPosicaoPneu] = useState('Dianteiro Esquerdo e Direito');
  const [marcaMedidaPneu, setMarcaMedidaPneu] = useState('295/80 R22.5');
  const [fogoPneu, setFogoPneu] = useState('');

  const podeSalvar = descricao.trim().length > 0 && !isSyncing;

  const handleSubmit = e => {
    e.preventDefault();
    if (!podeSalvar) return;

    onSave({
      vehicleId: vehicle.id,
      tipo,
      data,
      km,
      descricao,
      oficina,
      custo,
      limparAvariaChecklist,
      fotoKm: null,
      fotoEtiqueta: null,
      detalhesPneu:
        tipo === 'Pneus'
          ? {
              posicao: posicaoPneu,
              marcaMedida: marcaMedidaPneu,
              fogo: fogoPneu
            }
          : null
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">Registrar Manutenção / Baixa Administrativa</h3>
            <p className="text-xs text-slate-400">
              {vehicle.placa} — {vehicle.modelo}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Registro</label>
            <select
              value={tipo}
              onChange={e => {
                const novoTipo = e.target.value;
                setTipo(novoTipo);
                if (
                  novoTipo === 'Alinhamento e Balanceamento Completo' ||
                  novoTipo === 'Revisão de Alinhamento'
                ) {
                  setOficina(prestadoraUnidade);
                }
              }}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="Alinhamento e Balanceamento Completo">
                Alinhamento e Balanceamento Completo (Ciclo 10k)
              </option>
              <option value="Revisão de Alinhamento">
                Revisão de Alinhamento Feita (Ciclo 10k)
              </option>
              <option value="Revisão de Alinhamento (Não Realizada)">
                Revisão de Alinhamento NÃO Realizada (Pular para próx. Alinhamento)
              </option>
              {!isImplemento && (
                <option value="Troca de Óleo">
                  Troca de Óleo (Interno • Zera ciclo 20.000 km)
                </option>
              )}
              <option value="Pneus">Troca / Rodízio de Pneus (Interno)</option>
              <option value="Outros">Outros Serviços / Corretiva</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Data</label>
              <input
                type="date"
                required
                value={data}
                onChange={e => setData(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">KM no Momento</label>
              <input
                type="number"
                required
                min={0}
                value={km}
                onChange={e => setKm(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
              />
            </div>
          </div>

          {(tipo === 'Alinhamento e Balanceamento Completo' ||
            tipo === 'Revisão de Alinhamento') && (
            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
              <Camera className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                As fotos do hodômetro e da etiqueta ({prestadoraUnidade}) são anexadas
                diretamente pelo <strong>motorista</strong> no App do Motorista. Aqui você realiza a
                baixa administrativa.
              </span>
            </div>
          )}

          {tipo === 'Pneus' && (
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Disc className="w-4 h-4 text-slate-700" />
                <span>Rastreabilidade de Pneus</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Posição / Eixo
                </label>
                <select
                  value={posicaoPneu}
                  onChange={e => setPosicaoPneu(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option>Dianteiro Esquerdo</option>
                  <option>Dianteiro Direito</option>
                  <option>Dianteiro Esquerdo e Direito</option>
                  <option>Tração Esquerda (Interno/Externo)</option>
                  <option>Tração Direita (Interno/Externo)</option>
                  <option>Truck / 3º Eixo</option>
                  <option>Carreta - 1º Eixo</option>
                  <option>Carreta - 2º Eixo</option>
                  <option>Carreta - 3º Eixo</option>
                  <option>Estepe</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Marca e Medida
                  </label>
                  <input
                    type="text"
                    value={marcaMedidaPneu}
                    onChange={e => setMarcaMedidaPneu(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nº de Fogo / Série
                  </label>
                  <input
                    type="text"
                    value={fogoPneu}
                    onChange={e => setFogoPneu(e.target.value)}
                    placeholder="Ex: FG-1099"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Observações / Detalhes do Serviço *
            </label>
            <textarea
              required
              rows={2}
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              placeholder="Descreva o serviço realizado..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {tipo !== 'Revisão de Alinhamento (Não Realizada)' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Oficina / Local
                </label>
                <input
                  type="text"
                  value={oficina}
                  onChange={e => setOficina(e.target.value)}
                  placeholder={`Ex: ${prestadoraUnidade}`}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={custo}
                  onChange={e => setCusto(e.target.value)}
                  placeholder="0,00"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
          )}

          {vehicle.ultimoChecklist?.status === 'AVARIA' && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer">
              <input
                type="checkbox"
                checked={limparAvariaChecklist}
                onChange={e => setLimparAvariaChecklist(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600"
              />
              <span className="text-xs font-semibold text-emerald-900">
                Dar baixa na avaria aberta do checklist
              </span>
            </label>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!podeSalvar}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition ${
                podeSalvar
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isSyncing ? 'Salvando...' : 'Salvar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: CADASTRAR NOVO VEÍCULO
// ============================================================================
function NewVehicleModal({ carretas, isSyncing, onClose, onSave }) {
  const [placa, setPlaca] = useState('');
  const [modelo, setModelo] = useState('');
  const [categoria, setCategoria] = useState('Cavalo Mecânico');
  const [unidade, setUnidade] = useState('Matriz - Matão');
  const [prestadoraAlinhamento, setPrestadoraAlinhamento] = useState('RECAPEX');
  const [motorista, setMotorista] = useState('');
  const [kmAtual, setKmAtual] = useState('');
  const [kmUltimaTrocaOleo, setKmUltimaTrocaOleo] = useState('');
  const [proximaEtapaAlinhamento, setProximaEtapaAlinhamento] = useState('COMPLETO');
  const [kmBaseAlinhamento, setKmBaseAlinhamento] = useState('');
  const [carretaVinculadaId, setCarretaVinculadaId] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!placa.trim() || !modelo.trim()) return;

    const kmNum = Number(kmAtual) || 0;
    onSave({
      placa: placa.toUpperCase().trim(),
      modelo: modelo.trim(),
      categoria,
      unidade: unidade.trim() || 'Matriz - Matão',
      prestadoraAlinhamento: prestadoraAlinhamento.trim() || 'RECAPEX',
      motorista: motorista.trim() || 'Não atribuído',
      kmAtual: kmNum,
      intervaloOleo: 20000,
      kmUltimaTrocaOleo: kmUltimaTrocaOleo !== '' ? Number(kmUltimaTrocaOleo) : kmNum,
      proximaEtapaAlinhamento,
      kmBaseAlinhamento: kmBaseAlinhamento !== '' ? Number(kmBaseAlinhamento) : kmNum,
      carretaVinculadaId:
        categoria === 'Cavalo Mecânico' && carretaVinculadaId ? carretaVinculadaId : null
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <h3 className="font-bold text-base">Cadastrar Novo Veículo na Frota</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Placa *</label>
              <input
                type="text"
                required
                placeholder="ABC-1D23"
                value={placa}
                onChange={e => setPlaca(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Categoria *</label>
              <select
                value={categoria}
                onChange={e => setCategoria(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                <option value="Cavalo Mecânico">Cavalo Mecânico</option>
                <option value="Carreta / Implemento">Carreta / Implemento</option>
                <option value="Truck">Truck</option>
                <option value="Toco">Toco</option>
                <option value="Van">Van</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unidade / Filial *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Matriz - Matão"
                value={unidade}
                onChange={e => setUnidade(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Prestadora de Alinhamento *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: RECAPEX"
                value={prestadoraAlinhamento}
                onChange={e => setPrestadoraAlinhamento(e.target.value)}
                className="w-full px-3 py-2 bg-blue-50/60 border border-blue-200 rounded-xl text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Modelo / Marca *</label>
            <input
              type="text"
              required
              placeholder="Ex: Volvo FH 540 6x4"
              value={modelo}
              onChange={e => setModelo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Motorista Titular
              </label>
              <input
                type="text"
                placeholder="Nome do motorista"
                value={motorista}
                onChange={e => setMotorista(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                KM Atual (Hodômetro) *
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="Ex: 150000"
                value={kmAtual}
                onChange={e => setKmAtual(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
              />
            </div>
          </div>

          {categoria === 'Cavalo Mecânico' && carretas.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Vincular Carreta / Implemento (Opcional)
              </label>
              <select
                value={carretaVinculadaId}
                onChange={e => setCarretaVinculadaId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                <option value="">Nenhuma carreta vinculada</option>
                {carretas.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.placa} — {c.modelo}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 block">
              Parâmetros Iniciais (Óleo 20k • Alinhamento 10k/10k)
            </span>

            {categoria !== 'Carreta / Implemento' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  KM da Última Troca de Óleo (ciclo 20.000 km)
                </label>
                <input
                  type="number"
                  placeholder="Igual ao KM atual se deixar vazio"
                  value={kmUltimaTrocaOleo}
                  onChange={e => setKmUltimaTrocaOleo(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Próxima Etapa Alinhamento
                </label>
                <select
                  value={proximaEtapaAlinhamento}
                  onChange={e => setProximaEtapaAlinhamento(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="COMPLETO">Alinhamento Completo (10k)</option>
                  <option value="REVISAO">Revisão de Alinhamento (10k)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  KM do Último Serviço
                </label>
                <input
                  type="number"
                  placeholder="Igual ao KM atual"
                  value={kmBaseAlinhamento}
                  onChange={e => setKmBaseAlinhamento(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSyncing}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold"
            >
              {isSyncing ? 'Cadastrando...' : 'Cadastrar Veículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL LIGHTBOX PARA VISUALIZAR FOTOS AMPLIADAS
// ============================================================================
function PhotoLightboxModal({ title, url, onClose }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-slate-900 rounded-2xl max-w-2xl w-full overflow-hidden border border-slate-700 shadow-2xl"
      >
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-slate-800 text-white">
          <span className="text-sm font-bold">{title}</span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 bg-slate-950 flex items-center justify-center">
          <img
            src={url}
            alt={title}
            className="max-h-[70vh] w-auto rounded-xl object-contain"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VISÃO 2: APP DO MOTORISTA (CELULAR — ÚNICO PERFIL QUE ENVIA/POSTA FOTOS)
// ============================================================================
function DriverMobileSimulator({
  vehiclesWithHealth,
  drivers,
  occurrences,
  trips,
  isSyncing,
  onStartTripChecklist,
  onFinishTripChecklist,
  onRegisterAlignment,
  onAddOccurrence,
  onResolveOccurrence,
  onViewPhoto
}) {
  const [loggedDriverId, setLoggedDriverId] = useState(null);
  const [loginCodeInput, setLoginCodeInput] = useState('');
  const [loginPassInput, setLoginPassInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const loggedDriver = useMemo(
    () => drivers.find(d => d.id === loggedDriverId) || null,
    [drivers, loggedDriverId]
  );

  const carretas = vehiclesWithHealth.filter(v => v.categoria === 'Carreta / Implemento');

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  useEffect(() => {
    if (!selectedVehicleId && vehiclesWithHealth.length > 0) {
      setSelectedVehicleId(vehiclesWithHealth[0].id);
    }
  }, [vehiclesWithHealth, selectedVehicleId]);

  const currentVehicle =
    vehiclesWithHealth.find(v => v.id === selectedVehicleId) || vehiclesWithHealth[0];

  const activeTripForVehicle = useMemo(() => {
    if (!currentVehicle) return null;
    return (
      trips.find(
        t =>
          t.status === 'EM_VIAGEM' &&
          (t.vehicleId === currentVehicle.id || t.carretaId === currentVehicle.id)
      ) || null
    );
  }, [trips, currentVehicle]);

  const [selectedCarretaId, setSelectedCarretaId] = useState('');
  const [driverName, setDriverName] = useState('');

  useEffect(() => {
    if (loggedDriver?.nome) {
      setDriverName(loggedDriver.nome);
    }
  }, [loggedDriver]);

  const [mobileTab, setMobileTab] = useState('checklist');
  const [checklistStage, setChecklistStage] = useState('inicial');

  const [kmSaidaInput, setKmSaidaInput] = useState(0);
  const [destinoInput, setDestinoInput] = useState('');
  const [temAvariaSaida, setTemAvariaSaida] = useState(false);
  const [avariaSaidaDesc, setAvariaSaidaDesc] = useState('');
  const [avariaSaidaFoto, setAvariaSaidaFoto] = useState(null);
  const [kmSaidaError, setKmSaidaError] = useState('');
  const [results, setResults] = useState(() => {
    const init = {};
    CHECKLIST_ITEMS.forEach(item => {
      init[item.id] = { status: 'OK', descricao: '', impedeViagem: false };
    });
    return init;
  });

  const [kmRetornoInput, setKmRetornoInput] = useState(0);
  const [kmRetornoError, setKmRetornoError] = useState('');
  const [temAvariaRetorno, setTemAvariaRetorno] = useState(false);
  const [avariaRetornoDesc, setAvariaRetornoDesc] = useState('');
  const [avariaRetornoFoto, setAvariaRetornoFoto] = useState(null);

  const [deixouDeFazerAlgo, setDeixouDeFazerAlgo] = useState(false);
  const [naoFeitoItem, setNaoFeitoItem] = useState('Alinhamento e Balanceamento');
  const [naoFeitoMotivo, setNaoFeitoMotivo] = useState('');
  const [naoFeitoAutorizador, setNaoFeitoAutorizador] = useState('');

  const [alignTargetVehicleId, setAlignTargetVehicleId] = useState('');
  const [alignActionType, setAlignActionType] = useState('COMPLETO');
  const [alignKm, setAlignKm] = useState(0);
  const [alignOficina, setAlignOficina] = useState('RECAPEX');
  const [alignObs, setAlignObs] = useState('');
  const [alignFotoKm, setAlignFotoKm] = useState(null);
  const [alignFotoEtiqueta, setAlignFotoEtiqueta] = useState(null);

  const [occCategoria, setOccCategoria] = useState('Calibragem de Pneus');
  const [occDescricao, setOccDescricao] = useState('');
  const [occFotoAvaria, setOccFotoAvaria] = useState(null);
  const [resolvingOccId, setResolvingOccId] = useState(null);
  const [resolveObs, setResolveObs] = useState('');
  const [resolveFotoRecibo, setResolveFotoRecibo] = useState(null);

  useEffect(() => {
    if (!currentVehicle) return;
    setKmSaidaError('');
    setKmRetornoError('');
    setResolvingOccId(null);
    setResolveObs('');
    setResolveFotoRecibo(null);

    if (activeTripForVehicle) {
      setChecklistStage('retorno');
      setKmRetornoInput(Math.max(currentVehicle.kmAtual, activeTripForVehicle.kmSaida));
      setTemAvariaRetorno(false);
      setAvariaRetornoDesc('');
      setAvariaRetornoFoto(null);
      setDeixouDeFazerAlgo(false);
      setNaoFeitoMotivo('');
      setNaoFeitoAutorizador('');
    } else {
      setChecklistStage('inicial');
      setKmSaidaInput(currentVehicle.kmAtual || 0);
      setDestinoInput('');
      setTemAvariaSaida(false);
      setAvariaSaidaDesc('');
      setAvariaSaidaFoto(null);
    }
  }, [selectedVehicleId, activeTripForVehicle, currentVehicle]);

  const handleSelectVehicle = (newId, overrideDriverName = null) => {
    setSelectedVehicleId(newId);
    const found = vehiclesWithHealth.find(v => v.id === newId);
    if (found) {
      setDriverName(overrideDriverName || loggedDriver?.nome || found.motorista);
      setKmSaidaInput(found.kmAtual);
      setKmRetornoInput(found.kmAtual);
      setSelectedCarretaId(found.carretaVinculadaId || '');
      setAlignTargetVehicleId(found.id);
      setAlignKm(found.kmAtual);
      setAlignOficina(found.prestadoraAlinhamento || 'RECAPEX');
      setAlignActionType(
        found.proximaEtapaAlinhamento === 'REVISAO' ? 'REVISAO_FEITA' : 'COMPLETO'
      );
      setKmSaidaError('');
      setKmRetornoError('');
    }
  };

  const handleDriverLogin = e => {
    e.preventDefault();
    const codeClean = loginCodeInput.trim().toUpperCase();
    const found = drivers.find(
      d => d.codigoEmpresa.toUpperCase() === codeClean && d.senha === loginPassInput.trim()
    );
    if (!found) {
      setLoginError('Código da empresa (RH) ou senha inválidos.');
      return;
    }
    setLoginError('');
    setLoggedDriverId(found.id);
    setDriverName(found.nome);

    const activeTripByDriver = trips.find(
      t =>
        t.status === 'EM_VIAGEM' &&
        t.motorista.toLowerCase().trim() === found.nome.toLowerCase().trim()
    );
    if (activeTripByDriver) {
      handleSelectVehicle(activeTripByDriver.vehicleId, found.nome);
    } else if (vehiclesWithHealth[0]) {
      handleSelectVehicle(vehiclesWithHealth[0].id, found.nome);
    }
  };

  const handleDriverLogout = () => {
    setLoggedDriverId(null);
    setLoginCodeInput('');
    setLoginPassInput('');
    setLoginError('');
  };

  const buildExternalAlignmentAlerts = (veh, carretaObj) => {
    if (!veh) return [];
    const alerts = [];
    const vHealth = getVehicleHealth(veh);
    const prestadoraVeh = veh.prestadoraAlinhamento || 'RECAPEX';
    const isRevisao = veh.proximaEtapaAlinhamento === 'REVISAO';
    const nomeServico = isRevisao
      ? 'Revisão de Alinhamento (10.000 km)'
      : 'Alinhamento e Balanceamento Completo (10.000 km)';

    if (vHealth.kmRestanteAlinhamento <= 0) {
      alerts.push({
        targetVehicleId: veh.id,
        prestadora: prestadoraVeh,
        nivel: 'VERMELHO',
        titulo: `Manutenção vencida: levar veículo à ${prestadoraVeh} (${veh.placa})`,
        detalhe: `${nomeServico} venceu há ${Math.abs(
          vHealth.kmRestanteAlinhamento
        ).toLocaleString('pt-BR')} km. Leve à ${prestadoraVeh} e anexe foto do KM + etiqueta.`
      });
    } else if (vHealth.kmRestanteAlinhamento <= 1500) {
      alerts.push({
        targetVehicleId: veh.id,
        prestadora: prestadoraVeh,
        nivel: 'AMARELO',
        titulo: `Lembrete ${prestadoraVeh}: Agendar ${nomeServico} — ${veh.placa}`,
        detalhe: `Faltam ${vHealth.kmRestanteAlinhamento.toLocaleString(
          'pt-BR'
        )} km (meta aos ${vHealth.kmMetaAlinhamento.toLocaleString('pt-BR')} km).`
      });
    }

    if (veh.categoria === 'Cavalo Mecânico' && carretaObj) {
      const cHealth = getVehicleHealth(carretaObj);
      const prestadoraCarreta =
        carretaObj.prestadoraAlinhamento || prestadoraVeh || 'RECAPEX';
      const cIsRevisao = carretaObj.proximaEtapaAlinhamento === 'REVISAO';
      const cNomeServico = cIsRevisao
        ? 'Revisão de Alinhamento da Carreta'
        : 'Alinhamento e Balanceamento da Carreta';

      if (cHealth.kmRestanteAlinhamento <= 0) {
        alerts.push({
          targetVehicleId: carretaObj.id,
          prestadora: prestadoraCarreta,
          nivel: 'VERMELHO',
          titulo: `Manutenção vencida: levar carreta à ${prestadoraCarreta} (${carretaObj.placa})`,
          detalhe: `${cNomeServico} passou ${Math.abs(
            cHealth.kmRestanteAlinhamento
          ).toLocaleString('pt-BR')} km do prazo.`
        });
      } else if (cHealth.kmRestanteAlinhamento <= 1500) {
        alerts.push({
          targetVehicleId: carretaObj.id,
          prestadora: prestadoraCarreta,
          nivel: 'AMARELO',
          titulo: `Lembrete ${prestadoraCarreta}: ${cNomeServico} em breve — ${carretaObj.placa}`,
          detalhe: `Faltam ${cHealth.kmRestanteAlinhamento.toLocaleString('pt-BR')} km.`
        });
      }
    }

    return alerts.sort((a, b) => (a.nivel === 'VERMELHO' ? -1 : 1));
  };

  const openAlignmentFormFromAlert = alerta => {
    const target = vehiclesWithHealth.find(v => v.id === alerta.targetVehicleId);
    if (!target) return;
    setAlignTargetVehicleId(target.id);
    setAlignKm(target.kmAtual);
    setAlignActionType(
      target.proximaEtapaAlinhamento === 'REVISAO' ? 'REVISAO_FEITA' : 'COMPLETO'
    );
    setAlignOficina(alerta.prestadora || target.prestadoraAlinhamento || 'RECAPEX');
    setAlignFotoKm(null);
    setAlignFotoEtiqueta(null);
    setAlignObs('');
    setMobileTab('alinhamento');
  };

  const handleSendInitialChecklist = e => {
    e.preventDefault();
    if (!currentVehicle || isSyncing) return;

    const numericKm = Number(kmSaidaInput);
    if (isNaN(numericKm) || numericKm < currentVehicle.kmAtual) {
      setKmSaidaError(
        `O KM inicial não pode ser menor que o atual (${currentVehicle.kmAtual.toLocaleString(
          'pt-BR'
        )} km).`
      );
      return;
    }
    if (!destinoInput.trim()) return;
    setKmSaidaError('');

    onStartTripChecklist({
      vehicleId: currentVehicle.id,
      carretaId: currentVehicle.categoria === 'Cavalo Mecânico' ? selectedCarretaId : null,
      motorista: driverName.trim() || currentVehicle.motorista,
      kmSaida: numericKm,
      destino: destinoInput.trim(),
      avariaSaida: {
        possui: temAvariaSaida,
        descricao: temAvariaSaida ? avariaSaidaDesc : '',
        foto: temAvariaSaida ? avariaSaidaFoto : null
      },
      checklistResults: results
    });
  };

  const handleSendReturnChecklist = e => {
    e.preventDefault();
    if (!currentVehicle || !activeTripForVehicle || isSyncing) return;

    const numericKm = Number(kmRetornoInput);
    if (isNaN(numericKm) || numericKm < activeTripForVehicle.kmSaida) {
      setKmRetornoError(
        `O KM de retorno deve ser maior ou igual ao KM de saída (${activeTripForVehicle.kmSaida.toLocaleString(
          'pt-BR'
        )} km).`
      );
      return;
    }
    if (deixouDeFazerAlgo && (!naoFeitoMotivo.trim() || !naoFeitoAutorizador.trim())) {
      return;
    }
    setKmRetornoError('');

    onFinishTripChecklist({
      tripId: activeTripForVehicle.id,
      vehicleId: currentVehicle.id,
      kmRetorno: numericKm,
      avariaRetorno: {
        possui: temAvariaRetorno,
        descricao: temAvariaRetorno ? avariaRetornoDesc : '',
        foto: temAvariaRetorno ? avariaRetornoFoto : null
      },
      pendenciaNaoRealizada: {
        houve: deixouDeFazerAlgo,
        item: naoFeitoItem,
        motivo: naoFeitoMotivo,
        autorizadoPor: naoFeitoAutorizador
      }
    });
  };

  const handleSaveAlignmentDriver = e => {
    e.preventDefault();
    if (isSyncing) return;
    const targetVeh =
      vehiclesWithHealth.find(v => v.id === alignTargetVehicleId) || currentVehicle;
    if (!targetVeh) return;

    const exigeFotos =
      alignActionType === 'COMPLETO' || alignActionType === 'REVISAO_FEITA';
    if (exigeFotos && (!alignFotoKm || !alignFotoEtiqueta)) return;

    const tipoFinal =
      alignActionType === 'COMPLETO'
        ? 'Alinhamento e Balanceamento Completo'
        : alignActionType === 'REVISAO_FEITA'
        ? 'Revisão de Alinhamento'
        : 'Revisão de Alinhamento (Não Realizada)';

    onRegisterAlignment({
      vehicleId: targetVeh.id,
      tipo: tipoFinal,
      data: new Date().toISOString().split('T')[0],
      km: Number(alignKm) || targetVeh.kmAtual,
      descricao:
        alignObs.trim() ||
        `${tipoFinal} registrado via App por ${driverName || targetVeh.motorista}.`,
      oficina:
        alignActionType === 'REVISAO_NAO_FEITA'
          ? 'Não realizada'
          : alignOficina.trim() || 'RECAPEX',
      custo: 0,
      detalhesPneu: null,
      limparAvariaChecklist: false,
      fotoKm: exigeFotos ? alignFotoKm : null,
      fotoEtiqueta: exigeFotos ? alignFotoEtiqueta : null
    });

    setAlignFotoKm(null);
    setAlignFotoEtiqueta(null);
    setAlignObs('');
    setMobileTab('checklist');
  };

  const handleCreateOccurrence = e => {
    e.preventDefault();
    if (!occDescricao.trim() || !currentVehicle || isSyncing) return;

    onAddOccurrence({
      vehicleId: currentVehicle.id,
      motorista: driverName.trim() || currentVehicle.motorista,
      categoriaOcorrencia: occCategoria,
      descricao: occDescricao.trim(),
      km:
        Number(checklistStage === 'retorno' ? kmRetornoInput : kmSaidaInput) ||
        currentVehicle.kmAtual,
      fotoAvaria: occFotoAvaria
    });

    setOccDescricao('');
    setOccFotoAvaria(null);
  };

  if (vehiclesWithHealth.length === 0) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
        <Truck className="w-10 h-10 text-slate-300 mx-auto" />
        <p className="text-sm font-bold text-slate-800">Nenhum veículo cadastrado ainda</p>
        <p className="text-xs text-slate-500">
          Peça ao líder para cadastrar os veículos no Painel do Líder primeiro.
        </p>
      </div>
    );
  }

  const { health } = currentVehicle;
  const linkedCarreta =
    currentVehicle.categoria === 'Cavalo Mecânico' && selectedCarretaId
      ? vehiclesWithHealth.find(v => v.id === selectedCarretaId)
      : null;

  const externalAlerts = buildExternalAlignmentAlerts(currentVehicle, linkedCarreta);
  const vehicleOccurrences = occurrences.filter(o => o.vehicleId === currentVehicle.id);
  const openVehicleOccsCount = vehicleOccurrences.filter(o => o.status === 'ABERTA').length;

  const targetAlignVeh =
    vehiclesWithHealth.find(v => v.id === alignTargetVehicleId) || currentVehicle;
  const prestadoraTargetAlign = targetAlignVeh.prestadoraAlinhamento || 'RECAPEX';
  const alignExigeFotos =
    alignActionType === 'COMPLETO' || alignActionType === 'REVISAO_FEITA';
  const alignPodeEnviar =
    !isSyncing &&
    (!alignExigeFotos || (Boolean(alignFotoKm) && Boolean(alignFotoEtiqueta)));

  const hasAnyPendingAlert =
    externalAlerts.length > 0 ||
    Boolean(activeTripForVehicle?.avariaSaida?.possui) ||
    temAvariaRetorno;

  const returnCanSubmit =
    !isSyncing &&
    (!temAvariaRetorno ||
      (avariaRetornoDesc.trim().length > 0 && Boolean(avariaRetornoFoto))) &&
    (!deixouDeFazerAlgo ||
      (naoFeitoMotivo.trim().length > 0 && naoFeitoAutorizador.trim().length > 0));

  return (
    <div className="flex justify-center py-1">
      <div className="w-full max-w-[430px] bg-slate-900 rounded-[2.25rem] p-2.5 sm:p-3 shadow-2xl border-4 border-slate-800">
        <div className="bg-slate-100 rounded-[1.75rem] overflow-hidden flex flex-col min-h-[680px] max-h-[820px]">
          {/* Cabeçalho do App */}
          <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-amber-400" />
              <div>
                <span className="font-bold text-sm block leading-none">
                  FrotaControl Motorista
                </span>
                <span className="text-[10px] text-slate-400">
                  {loggedDriver
                    ? `Cód. RH ${loggedDriver.codigoEmpresa} • ${loggedDriver.nome}`
                    : 'Login por Código RH'}
                </span>
              </div>
            </div>
            {loggedDriver ? (
              <button
                type="button"
                onClick={handleDriverLogout}
                className="text-[10px] font-extrabold bg-slate-800 hover:bg-red-900/60 text-slate-200 border border-slate-700 px-2.5 py-1 rounded-full flex items-center gap-1 transition"
              >
                <LogOut className="w-3 h-3 text-amber-400" />
                <span>Sair</span>
              </button>
            ) : (
              <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                LOGIN RH
              </span>
            )}
          </div>

          {!loggedDriver ? (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between space-y-5">
              <form
                onSubmit={handleDriverLogin}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 mt-2"
              >
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center mx-auto mb-2">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-base text-slate-900">
                    Identificação do Motorista
                  </h4>
                  <p className="text-xs text-slate-500">
                    Informe o <strong>Código da Empresa (RH)</strong> e sua senha.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Código da Empresa (RH)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 1042"
                    value={loginCodeInput}
                    onChange={e => setLoginCodeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-extrabold uppercase text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Senha
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={loginPassInput}
                    onChange={e => setLoginPassInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900"
                  />
                </div>

                {loginError && (
                  <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 text-center">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-md transition"
                >
                  Entrar no App
                </button>
              </form>

              {drivers.length > 0 && (
                <div className="bg-slate-200/70 p-3.5 rounded-2xl border border-slate-300/70 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase text-slate-600 block">
                    Motoristas Cadastrados no Banco:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {drivers.map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setLoginCodeInput(d.codigoEmpresa);
                          setLoginPassInput(d.senha);
                          setLoginError('');
                        }}
                        className="text-left p-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[11px] transition"
                      >
                        <span className="font-mono font-extrabold text-indigo-700 block">
                          Cód. {d.codigoEmpresa}
                        </span>
                        <span className="font-bold text-slate-800 truncate block">{d.nome}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 bg-slate-800 text-xs font-bold border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setMobileTab('checklist')}
                  className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                    mobileTab === 'checklist'
                      ? 'border-amber-400 text-white bg-slate-900/50'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Checklist</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileTab('alinhamento')}
                  className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition relative ${
                    mobileTab === 'alinhamento'
                      ? 'border-amber-400 text-white bg-slate-900/50'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Alinhamento</span>
                  {externalAlerts.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMobileTab('ocorrencias')}
                  className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition relative ${
                    mobileTab === 'ocorrencias'
                      ? 'border-amber-400 text-white bg-slate-900/50'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Ocorrências</span>
                  {openVehicleOccsCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 text-[10px] rounded-full bg-amber-400 text-slate-950 font-extrabold">
                      {openVehicleOccsCount}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between bg-indigo-50/70 px-3 py-2 rounded-xl border border-indigo-100 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="font-extrabold text-indigo-950 truncate">
                        {loggedDriver.nome}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-indigo-700 shrink-0">
                      CNH {loggedDriver.cnhCategoria} • {loggedDriver.cnhNumero}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Veículo Selecionado (Rodízio)
                    </label>
                    <select
                      value={selectedVehicleId}
                      onChange={e => handleSelectVehicle(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-900"
                    >
                      {vehiclesWithHealth.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.placa} • {v.categoria} ({v.unidade || 'Matriz - Matão'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {currentVehicle.categoria === 'Cavalo Mecânico' && (
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                        Carreta Engatada nesta Viagem
                      </label>
                      <select
                        value={selectedCarretaId}
                        onChange={e => setSelectedCarretaId(e.target.value)}
                        className="w-full px-3 py-2 bg-indigo-50/50 border border-indigo-200 rounded-xl text-xs font-bold text-indigo-950"
                      >
                        <option value="">Sem carreta engatada (Cavalo solto)</option>
                        {carretas.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.placa} — {c.modelo}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium truncate pr-2">
                      {health.etapaAtualLabel}:
                    </span>
                    <span
                      className={`font-extrabold whitespace-nowrap ${
                        health.kmRestanteAlinhamento <= 0
                          ? 'text-red-600'
                          : health.kmRestanteAlinhamento <= 1500
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {health.kmRestanteAlinhamento > 0
                        ? `Faltam ${health.kmRestanteAlinhamento.toLocaleString('pt-BR')} km`
                        : `VENCIDO (${Math.abs(health.kmRestanteAlinhamento).toLocaleString(
                            'pt-BR'
                          )} km)`}
                    </span>
                  </div>
                </div>

                {mobileTab === 'checklist' && (
                  <div className="space-y-3.5">
                    {externalAlerts.length > 0 && (
                      <div className="space-y-2">
                        {externalAlerts.map((alerta, idx) => (
                          <div
                            key={idx}
                            className={`p-3.5 rounded-2xl border shadow-xs ${
                              alerta.nivel === 'VERMELHO'
                                ? 'bg-red-600 text-white border-red-700'
                                : 'bg-amber-400 text-slate-950 border-amber-500'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-extrabold leading-snug">
                                  {alerta.titulo}
                                </p>
                                <p
                                  className={`text-[11px] mt-1 leading-snug ${
                                    alerta.nivel === 'VERMELHO'
                                      ? 'text-red-100'
                                      : 'text-amber-950/90'
                                  }`}
                                >
                                  {alerta.detalhe}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => openAlignmentFormFromAlert(alerta)}
                                  className={`mt-2.5 w-full py-1.5 px-3 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 shadow-2xs transition ${
                                    alerta.nivel === 'VERMELHO'
                                      ? 'bg-white text-red-700 hover:bg-red-50'
                                      : 'bg-slate-900 text-white hover:bg-slate-800'
                                  }`}
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>Dar Baixa (Exige Foto KM + Etiqueta)</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-1.5 bg-slate-200 p-1 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => setChecklistStage('inicial')}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition ${
                          checklistStage === 'inicial'
                            ? 'bg-slate-900 text-white shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5 text-amber-400" />
                        <span>1. Inicial (Saída)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChecklistStage('retorno')}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition relative ${
                          checklistStage === 'retorno'
                            ? 'bg-emerald-700 text-white shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>2. Retorno (Chegada)</span>
                        {activeTripForVehicle && (
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                        )}
                      </button>
                    </div>

                    {checklistStage === 'inicial' ? (
                      <form onSubmit={handleSendInitialChecklist} className="space-y-3.5">
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-900">
                              Dados de Saída (Início de Viagem)
                            </span>
                            <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                              Cód. RH {loggedDriver.codigoEmpresa}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                KM Inicial (Saída) *
                              </label>
                              <input
                                type="number"
                                required
                                value={kmSaidaInput}
                                onChange={e => setKmSaidaInput(e.target.value)}
                                className="w-full px-3 py-2 bg-amber-50 border border-amber-300 rounded-xl text-sm font-extrabold text-slate-900"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                Destino da Viagem *
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="Ex: Campinas - SP"
                                value={destinoInput}
                                onChange={e => setDestinoInput(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                              />
                            </div>
                          </div>

                          {kmSaidaError && (
                            <p className="text-[11px] text-red-600 font-bold">{kmSaidaError}</p>
                          )}
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                          <span className="text-xs font-extrabold text-slate-800 block">
                            Veículo/Carreta possui avaria na saída? (Ex.: lona rasgada)
                          </span>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setTemAvariaSaida(false)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                !temAvariaSaida
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Sem avaria na saída
                            </button>
                            <button
                              type="button"
                              onClick={() => setTemAvariaSaida(true)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                temAvariaSaida
                                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Sim, registrar avaria
                            </button>
                          </div>

                          {temAvariaSaida && (
                            <div className="space-y-2.5 pt-2 border-t border-slate-100">
                              <textarea
                                required
                                rows={2}
                                placeholder="Ex: Lona lateral direita do Sider com pequeno rasgo..."
                                value={avariaSaidaDesc}
                                onChange={e => setAvariaSaidaDesc(e.target.value)}
                                className="w-full px-3 py-2 bg-amber-50/40 border border-amber-300 rounded-xl text-xs"
                              />

                              <PhotoProofUploader
                                label="Foto da Avaria na Saída (Opcional)"
                                hint="Ajuda o líder a avaliar reparo no destino."
                                value={avariaSaidaFoto}
                                onChange={setAvariaSaidaFoto}
                                sampleTitle="AVARIA NA SAÍDA"
                                sampleSub={`Placa ${currentVehicle.placa} • Destino ${
                                  destinoInput || 'Rota'
                                }`}
                              />
                            </div>
                          )}
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                          <span className="text-xs font-extrabold text-slate-800 block">
                            Inspeção Rápida de Saída
                          </span>

                          {CHECKLIST_ITEMS.map(item => {
                            const st = results[item.id]?.status || 'OK';
                            return (
                              <div
                                key={item.id}
                                className={`p-2.5 rounded-xl border transition ${
                                  st === 'PROBLEMA'
                                    ? 'bg-red-50 border-red-200'
                                    : 'bg-slate-50/70 border-slate-100'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-slate-800 leading-snug">
                                    {item.label}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setResults(prev => ({
                                          ...prev,
                                          [item.id]: {
                                            ...prev[item.id],
                                            status: 'OK',
                                            descricao: ''
                                          }
                                        }))
                                      }
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                                        st === 'OK'
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-white border border-slate-200 text-slate-500'
                                      }`}
                                    >
                                      OK
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setResults(prev => ({
                                          ...prev,
                                          [item.id]: {
                                            ...prev[item.id],
                                            status: 'PROBLEMA'
                                          }
                                        }))
                                      }
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                                        st === 'PROBLEMA'
                                          ? 'bg-red-600 text-white'
                                          : 'bg-white border border-slate-200 text-slate-500'
                                      }`}
                                    >
                                      Avaria
                                    </button>
                                  </div>
                                </div>

                                {st === 'PROBLEMA' && (
                                  <input
                                    type="text"
                                    required
                                    placeholder="Descreva o problema encontrado..."
                                    value={results[item.id]?.descricao || ''}
                                    onChange={e =>
                                      setResults(prev => ({
                                        ...prev,
                                        [item.id]: {
                                          ...prev[item.id],
                                          descricao: e.target.value
                                        }
                                      }))
                                    }
                                    className="mt-2 w-full px-2.5 py-1.5 bg-white border border-red-200 rounded-lg text-xs"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="submit"
                          disabled={isSyncing}
                          className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition"
                        >
                          <LogOut className="w-4 h-4 text-amber-400" />
                          <span>
                            {isSyncing
                              ? 'Salvando...'
                              : 'Confirmar Checklist Inicial & Iniciar Viagem'}
                          </span>
                        </button>
                      </form>
                    ) : !activeTripForVehicle ? (
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center space-y-2">
                        <Navigation className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-xs font-bold text-slate-700">
                          Nenhuma viagem aberta para {currentVehicle.placa}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Faça primeiro o <strong>1. Checklist Inicial (Saída)</strong> antes de
                          registrar o retorno.
                        </p>
                        <button
                          type="button"
                          onClick={() => setChecklistStage('inicial')}
                          className="mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                        >
                          Ir para Checklist Inicial
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSendReturnChecklist} className="space-y-3.5">
                        <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 space-y-3">
                          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs space-y-1">
                            <div className="flex items-center justify-between font-extrabold text-emerald-950">
                              <span>Viagem Ativa → {activeTripForVehicle.destino}</span>
                              <span>{activeTripForVehicle.motorista}</span>
                            </div>
                            <p className="text-[11px] text-emerald-800">
                              Saída:{' '}
                              <strong>
                                {activeTripForVehicle.kmSaida.toLocaleString('pt-BR')} km
                              </strong>{' '}
                              ({activeTripForVehicle.dataSaida})
                            </p>
                            {activeTripForVehicle.avariaSaida?.possui && (
                              <p className="text-[11px] text-amber-900 font-semibold pt-1">
                                Avaria registrada na saída:{' '}
                                {activeTripForVehicle.avariaSaida.descricao}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              KM de Retorno (Chegada) *
                            </label>
                            <input
                              type="number"
                              required
                              min={activeTripForVehicle.kmSaida}
                              value={kmRetornoInput}
                              onChange={e => setKmRetornoInput(e.target.value)}
                              className="w-full px-3 py-2 bg-emerald-50/60 border border-emerald-300 rounded-xl text-sm font-extrabold text-slate-900"
                            />
                            {Number(kmRetornoInput) >= activeTripForVehicle.kmSaida && (
                              <span className="text-[11px] font-bold text-emerald-700 mt-1 block">
                                Rodagem nesta viagem: +
                                {(
                                  Number(kmRetornoInput) - activeTripForVehicle.kmSaida
                                ).toLocaleString('pt-BR')}{' '}
                                km
                              </span>
                            )}
                            {kmRetornoError && (
                              <p className="text-[11px] text-red-600 font-bold mt-1">
                                {kmRetornoError}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                          <span className="text-xs font-extrabold text-slate-800 block">
                            Houve nova avaria ou dano no retorno?
                          </span>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setTemAvariaRetorno(false)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                !temAvariaRetorno
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Não, retornou OK
                            </button>
                            <button
                              type="button"
                              onClick={() => setTemAvariaRetorno(true)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                temAvariaRetorno
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Sim, registrar avaria
                            </button>
                          </div>

                          {temAvariaRetorno && (
                            <div className="space-y-2.5 pt-2 border-t border-slate-100">
                              <textarea
                                required
                                rows={2}
                                placeholder="Descreva a avaria encontrada no retorno..."
                                value={avariaRetornoDesc}
                                onChange={e => setAvariaRetornoDesc(e.target.value)}
                                className="w-full px-3 py-2 bg-red-50/40 border border-red-300 rounded-xl text-xs"
                              />

                              <PhotoProofUploader
                                label="Foto da Avaria no Retorno *"
                                hint="Obrigatório anexar foto da avaria na chegada."
                                value={avariaRetornoFoto}
                                onChange={setAvariaRetornoFoto}
                                sampleTitle="AVARIA NO RETORNO"
                                sampleSub={`Placa ${currentVehicle.placa} • Retorno ${activeTripForVehicle.destino}`}
                              />
                            </div>
                          )}
                        </div>

                        <div
                          className={`p-3.5 rounded-2xl border space-y-3 ${
                            hasAnyPendingAlert || deixouDeFazerAlgo
                              ? 'bg-amber-50 border-amber-300'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div>
                            <span className="text-xs font-extrabold text-slate-900 block">
                              Algum alinhamento ou conserto (ex.: rasgo) deixou de ser feito?
                            </span>
                            {hasAnyPendingAlert && (
                              <span className="text-[11px] text-amber-900 font-semibold block mt-0.5">
                                Este veículo possui alinhamento pendente ou avaria registrada.
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setDeixouDeFazerAlgo(false)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                !deixouDeFazerAlgo
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              Tudo OK / Realizado
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeixouDeFazerAlgo(true)}
                              className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                                deixouDeFazerAlgo
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              Não foi feito (Justificar)
                            </button>
                          </div>

                          {deixouDeFazerAlgo && (
                            <div className="space-y-2.5 pt-2 border-t border-amber-200">
                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  O que não foi feito na viagem? *
                                </label>
                                <select
                                  value={naoFeitoItem}
                                  onChange={e => setNaoFeitoItem(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                                >
                                  <option value="Alinhamento e Balanceamento">
                                    Alinhamento e Balanceamento
                                  </option>
                                  <option value="Revisão de Alinhamento (10k)">
                                    Revisão de Alinhamento (10k)
                                  </option>
                                  <option value="Reparo de Lona / Sider Rasgada">
                                    Reparo de Lona / Sider Rasgada
                                  </option>
                                  <option value="Outro Conserto / Avaria">
                                    Outro Conserto / Avaria
                                  </option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  Motivo de não ter feito *
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Ex: Sem oficina credenciada no destino..."
                                  value={naoFeitoMotivo}
                                  onChange={e => setNaoFeitoMotivo(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-red-900 mb-1">
                                  Quem autorizou não fazer? *
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Nome ou cargo de quem autorizou..."
                                  value={naoFeitoAutorizador}
                                  onChange={e => setNaoFeitoAutorizador(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-red-300 rounded-xl text-xs font-bold"
                                />
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {[
                                    'Líder de Frota',
                                    'Coordenação Logística',
                                    'Oficina Interna'
                                  ].map(sug => (
                                    <button
                                      key={sug}
                                      type="button"
                                      onClick={() => setNaoFeitoAutorizador(sug)}
                                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                                    >
                                      + {sug}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={!returnCanSubmit}
                          className={`w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition ${
                            returnCanSubmit
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <LogIn className="w-4 h-4" />
                          <span>
                            {isSyncing ? 'Salvando...' : 'Concluir Checklist de Retorno'}
                          </span>
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {mobileTab === 'alinhamento' && (
                  <form
                    onSubmit={handleSaveAlignmentDriver}
                    className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3.5"
                  >
                    <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-2.5">
                      <Compass className="w-5 h-5 text-blue-600" />
                      <div>
                        <h4 className="font-bold text-sm">
                          Alinhamento & Revisão • {prestadoraTargetAlign}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {targetAlignVeh.unidade || 'Matriz - Matão'} • Ciclo 10.000 km
                        </p>
                      </div>
                    </div>

                    {linkedCarreta && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Qual placa realizou o serviço?
                        </label>
                        <select
                          value={alignTargetVehicleId}
                          onChange={e => {
                            const id = e.target.value;
                            setAlignTargetVehicleId(id);
                            const found = vehiclesWithHealth.find(v => v.id === id);
                            if (found) {
                              setAlignOficina(found.prestadoraAlinhamento || 'RECAPEX');
                              setAlignActionType(
                                found.proximaEtapaAlinhamento === 'REVISAO'
                                  ? 'REVISAO_FEITA'
                                  : 'COMPLETO'
                              );
                            }
                          }}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                        >
                          <option value={currentVehicle.id}>
                            {currentVehicle.placa} ({currentVehicle.categoria})
                          </option>
                          <option value={linkedCarreta.id}>
                            {linkedCarreta.placa} (Carreta Engatada)
                          </option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        O que foi realizado?
                      </label>
                      <select
                        value={alignActionType}
                        onChange={e => setAlignActionType(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                      >
                        <option value="COMPLETO">
                          Alinhamento e Balanceamento Completo (Exige 2 Fotos)
                        </option>
                        <option value="REVISAO_FEITA">
                          Revisão de Alinhamento Feita (Exige 2 Fotos)
                        </option>
                        <option value="REVISAO_NAO_FEITA">
                          Revisão NÃO Realizada (Pular para próx. Alinhamento)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        KM no Painel no Momento
                      </label>
                      <input
                        type="number"
                        required
                        value={alignKm}
                        onChange={e => setAlignKm(e.target.value)}
                        className="w-full px-3 py-2 bg-amber-50 border border-amber-300 rounded-xl text-sm font-extrabold"
                      />
                    </div>

                    {alignExigeFotos && (
                      <div className="space-y-3">
                        <PhotoProofUploader
                          label="1. Foto do Hodômetro (KM) *"
                          hint="Tire foto nítida do painel mostrando o KM."
                          value={alignFotoKm}
                          onChange={setAlignFotoKm}
                          sampleTitle={`HODÔMETRO: ${Number(alignKm).toLocaleString('pt-BR')} KM`}
                          sampleSub={`Placa ${targetAlignVeh.placa} • Motorista ${
                            driverName || loggedDriver.nome
                          }`}
                        />

                        <PhotoProofUploader
                          label={`2. Foto da Etiqueta ${prestadoraTargetAlign} / Comprovante *`}
                          hint={`Tire foto da etiqueta da ${prestadoraTargetAlign} ou OS.`}
                          value={alignFotoEtiqueta}
                          onChange={setAlignFotoEtiqueta}
                          sampleTitle={`ETIQUETA ${prestadoraTargetAlign.toUpperCase()}`}
                          sampleSub={`Próx. meta: ${(
                            Number(alignKm) + 10000
                          ).toLocaleString('pt-BR')} km`}
                        />

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Unidade / Oficina Credenciada
                          </label>
                          <input
                            type="text"
                            placeholder={prestadoraTargetAlign}
                            value={alignOficina}
                            onChange={e => setAlignOficina(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Observação (Opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Alinhado dianteira e conferido geometria"
                        value={alignObs}
                        onChange={e => setAlignObs(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!alignPodeEnviar}
                      className={`w-full py-3 px-4 rounded-2xl text-xs font-extrabold shadow-md transition ${
                        alignPodeEnviar
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {isSyncing
                        ? 'Salvando...'
                        : alignExigeFotos && (!alignFotoKm || !alignFotoEtiqueta)
                        ? 'Anexe Foto do KM + Foto da Etiqueta'
                        : 'Confirmar & Enviar ao Líder'}
                    </button>
                  </form>
                )}

                {mobileTab === 'ocorrencias' && (
                  <div className="space-y-4">
                    <form
                      onSubmit={handleCreateOccurrence}
                      className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-slate-900">
                        <Lightbulb className="w-4 h-4 text-indigo-600" />
                        <h4 className="font-bold text-sm">Relatar Ocorrência em Rota</h4>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: 'Calibragem de Pneus', short: 'Calibragem', icon: Wind },
                          {
                            label: 'Farol / Lâmpada Queimada',
                            short: 'Farol/Luz',
                            icon: Lightbulb
                          },
                          {
                            label: 'Outra Avaria em Rota',
                            short: 'Outra Avaria',
                            icon: AlertTriangle
                          }
                        ].map(btn => {
                          const Icon = btn.icon;
                          const active = occCategoria === btn.label;
                          return (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() => setOccCategoria(btn.label)}
                              className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition ${
                                active
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{btn.short}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Descrição do Problema *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={occDescricao}
                          onChange={e => setOccDescricao(e.target.value)}
                          placeholder="Ex: Farol baixo direito queimado..."
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>

                      <PhotoProofUploader
                        label="Foto da Avaria (Opcional)"
                        hint="Registre o farol, pneu ou peça com problema."
                        value={occFotoAvaria}
                        onChange={setOccFotoAvaria}
                        sampleTitle={occCategoria.toUpperCase()}
                        sampleSub={`Placa ${currentVehicle.placa} • Relato em Rota`}
                      />

                      <button
                        type="submit"
                        disabled={isSyncing}
                        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-sm"
                      >
                        {isSyncing ? 'Enviando...' : 'Registrar Ocorrência'}
                      </button>
                    </form>

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 px-1">
                        Histórico de Ocorrências ({currentVehicle.placa})
                      </h4>

                      {vehicleOccurrences.length === 0 ? (
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                          Nenhuma ocorrência registrada para esta placa.
                        </div>
                      ) : (
                        vehicleOccurrences.map(occ => (
                          <div
                            key={occ.id}
                            className={`bg-white p-3.5 rounded-2xl border text-xs space-y-2.5 ${
                              occ.status === 'ABERTA'
                                ? 'border-amber-300'
                                : 'border-emerald-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900">
                                {occ.categoriaOcorrencia}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  occ.status === 'ABERTA'
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {occ.status === 'ABERTA' ? 'Em Aberto' : 'Sanada'}
                              </span>
                            </div>

                            <p className="text-slate-700">{occ.descricao}</p>

                            {occ.status !== 'ABERTA' ? (
                              <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
                                <p>
                                  <strong>Solução:</strong> {occ.observacaoResolucao}
                                </p>
                                {occ.fotoRecibo && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onViewPhoto(`Recibo / OS - ${occ.placa}`, occ.fotoRecibo)
                                    }
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 underline"
                                  >
                                    <Receipt className="w-3.5 h-3.5" />
                                    <span>Ver foto do recibo / OS</span>
                                  </button>
                                )}
                              </div>
                            ) : resolvingOccId === occ.id ? (
                              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                                <input
                                  type="text"
                                  placeholder="Como foi sanado em rota?"
                                  value={resolveObs}
                                  onChange={e => setResolveObs(e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                                />

                                <PhotoProofUploader
                                  label="Foto do Recibo / Ordem de Serviço"
                                  hint="Anexe o comprovante."
                                  value={resolveFotoRecibo}
                                  onChange={setResolveFotoRecibo}
                                  sampleTitle="RECIBO / OS EM ROTA"
                                  sampleSub={`${occ.categoriaOcorrencia} • ${occ.placa}`}
                                />

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setResolvingOccId(null);
                                      setResolveObs('');
                                      setResolveFotoRecibo(null);
                                    }}
                                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSyncing}
                                    onClick={() => {
                                      onResolveOccurrence({
                                        occurrenceId: occ.id,
                                        observacaoResolucao:
                                          resolveObs.trim() || 'Sanado em rota pelo motorista.',
                                        fotoRecibo: resolveFotoRecibo,
                                        modo: 'ROTA'
                                      });
                                      setResolvingOccId(null);
                                      setResolveObs('');
                                      setResolveFotoRecibo(null);
                                    }}
                                    className="flex-1 py-2 rounded-xl bg-emerald-600 disabled:opacity-50 text-white font-bold"
                                  >
                                    Confirmar Baixa
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setResolvingOccId(occ.id);
                                  setResolveObs('');
                                  setResolveFotoRecibo(null);
                                }}
                                className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Marcar como Sanado em Rota (+ Recibo)</span>
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}