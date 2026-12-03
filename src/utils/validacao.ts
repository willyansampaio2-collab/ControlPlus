// Regras de formulário compartilhadas por Login e Cadastro.
// Retornam a mensagem de erro, ou null quando está tudo certo.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(email: string, senha: string): string | null {
  if (!email.trim() || !senha.trim()) return "Preencha todos os campos.";
  if (!EMAIL.test(email.trim())) return "Digite um e-mail válido.";
  if (senha.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
  return null;
}

export function validarCadastro(dados: {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  metaDias: string;
}): string | null {
  const { nome, email, senha, confirmarSenha, metaDias } = dados;
  if (!nome.trim() || !email.trim() || !senha.trim() || !confirmarSenha.trim() || !metaDias.trim()) {
    return "Preencha todos os campos.";
  }
  if (!EMAIL.test(email.trim())) return "Digite um e-mail válido.";
  if (senha.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
  if (senha.length > 72) return "A senha deve ter no máximo 72 caracteres.";
  if (senha !== confirmarSenha) return "As senhas não coincidem.";
  if (!/^\d+$/.test(metaDias.trim()) || Number(metaDias) < 1) return "A meta deve ser um número de dias maior que zero.";
  return null;
}
