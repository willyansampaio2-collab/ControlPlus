-- Autenticação: hash BCrypt da senha (60 caracteres; 100 deixa folga).
-- Fica NULL para usuários que já existiam: eles não conseguem entrar até ganharem senha.
ALTER TABLE usuarios ADD COLUMN senha_hash VARCHAR(100);
