-- K-O.R em SQL — memória e registros do foco: câmeras, visual, scanner e construção
CREATE TABLE IF NOT EXISTS registros (
  id INTEGER PRIMARY KEY,
  ia TEXT DEFAULT 'K-O.R',
  descricao TEXT,
  criado_em TEXT DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO registros (descricao) VALUES ('primeiro registro do K-O.R');
SELECT * FROM registros WHERE ia = 'K-O.R';
