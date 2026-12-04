// Tipos que espelham os DTOs da API Java (backend/src/main/java/.../dto).
// Se um DTO mudar lá, este arquivo precisa mudar junto.

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  metaDias: number;
  dataInicio: string; // AAAA-MM-DD
  vicio: string | null; // código do catálogo, ex.: "CIGARRO" (nulo em contas antigas)
  vicioNome: string | null; // texto para exibir
  gastoDiario: number | null; // média por dia (R$), calculada pela API
  gastoValor?: number | null; // quanto gastava a cada gastoPeriodoDias dias (R$)
  gastoPeriodoDias?: number | null;
};

// Item de GET /vicios.
export type VicioOpcao = { codigo: string; nome: string };

// Item de GET /gatilhos.
export type GatilhoOpcao = { codigo: string; nome: string };

export type Humor = "OTIMO" | "BEM" | "NEUTRO" | "MAL" | "PESSIMO";

// Item de GET /usuarios/{id}/conquistas (catálogo com o estado do usuário).
export type ConquistaApi = {
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: "SEQUENCIA" | "TOTAL" | "REGISTROS" | "META";
  alvo: number;
  atual: number;
  xp: number;
  desbloqueada: boolean;
  desbloqueadaEm: string | null;
};

export type LoginResponse = {
  token: string;
  tipo: "Bearer";
  expiraEm: string;
  usuario: Usuario;
};

export type DadosPerfil = {
  nome: string;
  email: string;
  metaDias: number;
  vicio: string;
  vicioDescricao?: string; // obrigatória quando vicio = "OUTRO"
  gastoValor?: number | null; // gasto a cada gastoPeriodoDias dias (R$)
  gastoPeriodoDias?: number;
};

export type CadastroUsuario = DadosPerfil & { senha: string };

// Um vício acompanhado (GET /usuarios/{id}/acompanhamentos), com o resumo dele.
export type Acompanhamento = {
  id: number;
  vicio: string;
  nome: string;
  gastoDiario: number | null; // média por dia
  gastoValor: number | null; // ex.: 120 ...
  gastoPeriodoDias: number; // ... a cada 7 dias
  dataInicio: string;
  principal: boolean;
  resumo: ResumoProgresso;
};

export type NovoAcompanhamento = { vicio: string; descricao?: string; gastoValor?: number | null; gastoPeriodoDias?: number };

export type Progresso = {
  id: number;
  usuarioId: number;
  acompanhamentoId?: number; // de qual vício é o registro
  data: string; // AAAA-MM-DD
  metaCumprida: boolean;
  observacoes: string | null;
  humor?: Humor | null;
  gatilho?: string | null; // só em dia de recaída
  novasConquistas?: ConquistaApi[]; // o que este registro desbloqueou (POST/PUT)
};

export type NovoProgresso = {
  data: string;
  metaCumprida: boolean;
  observacoes?: string;
  humor?: Humor;
  gatilho?: string;
  acompanhamentoId?: number; // sem ele, vai para o vício principal
};

export type ResumoProgresso = {
  usuarioId: number;
  totalRegistros: number;
  diasCumpridos: number;
  sequenciaAtual: number;
  melhorSequencia: number;
  metaDias: number;
  percentualMeta: number;
  metaAtingida: boolean;
  economia: number | null; // gastoValor x dias sem recaída / gastoPeriodoDias
  acompanhamentoId: number | null;
};
