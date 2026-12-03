-- Seletor de vícios: código do catálogo (enum Vicio) e descrição livre para OUTRO.
-- Nulos para usuários que já existiam; o app pede para escolher no Perfil.
ALTER TABLE usuarios ADD COLUMN vicio VARCHAR(30);
ALTER TABLE usuarios ADD COLUMN vicio_descricao VARCHAR(60);
