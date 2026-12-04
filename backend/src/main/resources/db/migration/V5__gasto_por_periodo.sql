-- Gasto com período: "R$ 120 a cada 7 dias" (um vape que dura uma semana) em vez
-- de só "R$ X por dia". A economia passa a ser valor x dias sem recaída / período.
-- O gasto diário antigo vira um gasto com período de 1 dia, então nada muda
-- para quem já tinha informado.
ALTER TABLE acompanhamentos RENAME COLUMN gasto_diario TO gasto_valor;
ALTER TABLE acompanhamentos ADD COLUMN gasto_periodo_dias INTEGER DEFAULT 1 NOT NULL;
ALTER TABLE acompanhamentos ADD CONSTRAINT ck_gasto_periodo_dias CHECK (gasto_periodo_dias BETWEEN 1 AND 365);
