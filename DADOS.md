# Dados da revisão espaçada • esquema 1.0

A base oficial é uma planilha nativa e privada no Google Drive. Cada uma das sete abas contém os cabeçalhos na linha 1 e uma entidade por linha a partir da linha 2. Preserve os cabeçalhos e a ordem das colunas. Use filtros para localizar linhas. O exportador JSON inclui todas as tabelas e a versão do esquema. O modo de demonstração tem uma base independente.

## Convenções

`id` identifica a entidade por toda a sua vida. UUIDs são recomendados. IDs estáveis legíveis também são aceitos. `versao` é um inteiro positivo que aumenta a cada edição. `criado_em` e `alterado_em` são instantes ISO 8601 UTC. Datas de atividade usam texto ISO `AAAA-MM-DD`. Uma célula vazia representa dado desconhecido, inclusive para duração e avaliações. Zero é aceito para contagens. Listas são arrays JSON de textos, por exemplo `["respiratorio","uti"]`. Objetos de auditoria são JSON. Escreva texto literal nas tabelas. As tabelas da aplicação não executam fórmulas.

## Tabelas

Todas começam com `id, versao, criado_em, alterado_em`. Os campos específicos, na ordem, são os seguintes.

| Aba | Campos e significado |
| --- | --- |
| CONTEUDOS | `nome, pai_id, tipo, etiquetas, estado, previo, favorito, profundidade, clinica, prova, referencia, limite_dias, prioridade_manual, motivo_prioridade, origem_id, observacoes, prerequisitos`. O pai, a origem de divisão e os pré-requisitos referenciam conteúdos. O nome e o tipo identificam o elemento no mapa. `previo` e `favorito` são booleanos. O limite de manutenção é opcional, em dias. |
| SESSOES | `data, minutos`. Exatamente uma sessão por data, com o total diário opcional. Atividades do mesmo dia compartilham seu ID. |
| REGISTROS | `sessao_id, conteudo_id, data, atividade, metodos, finalidade, progresso, recordacao, dificuldade, compreensao, aplicacao, evidencias, tipo_dificuldade, questoes, acertos, escopo, observacoes, origem, algoritmo, nivel_entrada, excecao, justificativa, objetivos_ids, nivel_anterior, nivel_resultante, inicio_anterior, fim_anterior, inicio_janela, fim_janela, motivo_janela, limite_aplicado`. Questões mistas podem ficar sem unidade. Os níveis, janelas e motivos documentam o resultado histórico. Métodos, evidências e objetivos são listas. |
| OBJETIVOS | `conteudo_id, descricao, situacao`. Um objetivo pertence a uma unidade. |
| ERROS | `conteudo_id, data, descricao, conceito, tipo_dificuldade, recorrencias, ultima_ocorrencia, situacao, evidencia, observacoes`. Uma linha representa um erro importante, e pode acumular ocorrências. |
| CONFIGURACOES | `chave, valor`. Parâmetros versionados do esquema e algoritmo. Preserve chaves únicas. |
| AUDITORIA | `tabela, alvo_id, acao, antes, depois`. Alterações relevantes incluidas no mesmo lote que suas linhas. Os retratos opcionais anteriores e posteriores permitem investigar correções. |

O esquema exato também é exportado por `src/storage.js` como `SCHEMA`. O modelo do repositório e a opção de criação no aplicativo partem dos mesmos cabeçalhos. Datas de estudo, contagens e minutos só devem ser registrados quando informados. No banco, cada linha de atividade representa o fato observado em uma unidade ou um conjunto de questões mistas. As relações usam IDs e nunca o número da linha.

## Escrita por uma integração

1. Leia os cabeçalhos, a configuração e as linhas relevantes, incluindo a sessão da data. Em uma nova sessão de 50 minutos com duas unidades, crie uma linha em SESSOES com `minutos = 50` e duas em REGISTROS com o mesmo `sessao_id`. Caso a sessão já exista, preserve seu ID e seus minutos salvo correção explícita.
2. Apresente a proposta e aguarde aprovação. Releia as linhas imediatamente antes da escrita. Compare valores, versão e IDs. Se houver diferença, apresente a mudança e reconcilie com o usuário.
3. Gere IDs imutáveis, registre o instante UTC e a versão do algoritmo. Ao corrigir, mantenha ID e criação, incremente a versão, atualize o instante e acrescente uma linha à AUDITORIA. Use o mesmo lote da Sheets API quando disponível.
4. Releia e confira os IDs e os valores gravados. Um erro de rede após o envio pode ocultar uma gravação concluída. Reutilize os mesmos IDs ao verificar uma nova tentativa. O aplicativo atualiza sua visão pela consulta à planilha.

## Reconciliação e recuperação

Exporte o JSON antes de migrações ou correções em massa. A importação compara IDs. IDs idênticos com valores idênticos são ignorados. Valores diferentes para o mesmo ID exigem análise antes de qualquer gravação. Para recuperar uma versão histórica, restaure em um modelo vazio, confira contagens, sessões por data, vínculos, avaliações e auditoria e então selecione essa base. Preserve o arquivo anterior. Uma restauração nunca exige substituir uma tabela inteira na base em uso.

As recomendações e o estado atual são derivados dos REGISTROS em ordem cronológica pelas regras em ALGORITMO.md. O histórico original de janelas permanece nos registros. Se uma correção retroativa exigir reavaliar janelas subsequentes, examine as diferenças e valide a correção antes de registrar novas alterações. Formatos de esquema não reconhecidos exigem migração explícita. A comparação antes da gravação e a releitura reduzem conflitos, mas dois editores ainda podem escrever no intervalo entre verificação e envio.
