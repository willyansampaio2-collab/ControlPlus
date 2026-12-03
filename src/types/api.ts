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
};

// Item de GET /vicios.
export type VicioOpcao = { codigo: string; nome: string };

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
};

export type CadastroUsuario = DadosPerfil & { senha: string };

export type Progresso = {
  id: number;
  usuarioId: number;
  data: string; // AAAA-MM-DD
  metaCumprida: boolean;
  observacoes: string | null;
};

export type NovoProgresso = {
  data: string;
  metaCumprida: boolean;
  observacoes?: string;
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
};
