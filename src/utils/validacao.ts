// Regras de formulário compartilhadas por Login, Cadastro e Perfil.
// Retornam a mensagem de erro, ou null quando está tudo certo.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(email: string, senha: string): string | null {
  if (!email.trim() || !senha.trim()) return "Preencha todos os campos.";
  if (!EMAIL.test(email.trim())) return "Digite um e-mail válido.";
  if (senha.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
  return null;
}

export function validarMeta(metaDias: string): string | null {
  if (!/^\d+$/.test(metaDias.trim()) || Number(metaDias) < 1) {
    return "A meta deve ser um número de dias maior que zero.";
  }
  return null;
}

// Vício escolhido no seletor; "OUTRO" precisa de descrição.
export function validarVicio(vicio: string | null, descricao: string): string | null {
  if (!vicio) return "Escolha o vício que quer acompanhar.";
  if (vicio === "OUTRO" && !descricao.trim()) return 'Descreva o vício em "Outro".';
  if (descricao.trim().length > 60) return "A descrição deve ter até 60 caracteres.";
  return null;
}

export function validarPerfil(dados: {
  nome: string;
  email: string;
  metaDias: string;
  vicio: string | null;
  vicioDescricao: string;
}): string | null {
  if (!dados.nome.trim() || !dados.email.trim() || !dados.metaDias.trim()) return "Preencha todos os campos.";
  if (!EMAIL.test(dados.email.trim())) return "Digite um e-mail válido.";
  return validarMeta(dados.metaDias) ?? validarVicio(dados.vicio, dados.vicioDescricao);
}

export function validarCadastro(dados: {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  metaDias: string;
  vicio: string | null;
  vicioDescricao: string;
}): string | null {
  const { senha, confirmarSenha } = dados;
  if (!senha.trim() || !confirmarSenha.trim()) return "Preencha todos os campos.";
  const erroPerfil = validarPerfil(dados);
  if (erroPerfil) return erroPerfil;
  if (senha.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
  if (senha.length > 72) return "A senha deve ter no máximo 72 caracteres.";
  if (senha !== confirmarSenha) return "As senhas não coincidem.";
  return null;
}

export function validarNovaSenha(atual: string, nova: string, confirmar: string): string | null {
  if (!atual || !nova || !confirmar) return "Preencha todos os campos.";
  if (nova.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
  if (nova.length > 72) return "A senha deve ter no máximo 72 caracteres.";
  if (nova !== confirmar) return "As senhas não coincidem.";
  if (nova === atual) return "A nova senha deve ser diferente da atual.";
  return null;
}
