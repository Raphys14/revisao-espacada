# Revisão e priorização · versão 1.0

O sistema usa regras locais e determinísticas. Os intervalos são sugestões de estudo em dias civis inteiros. O resultado expressa uma decisão pedagógica, sem estimar uma probabilidade de retenção.

| Nível | Abertura | Encerramento |
| --- | ---: | ---: |
| 1 | 1 | 3 |
| 2 | 4 | 7 |
| 3 | 8 | 14 |
| 4 | 15 | 30 |
| 5 | 31 | 60 |
| 6 | 61 | 90 |
| 7 | 91 | 120 |
| 8 | 121 | 180 |

## Reconstrução do ciclo

Cada unidade tem um único ciclo. A ordenação dos eventos usa data civil, instante de criação e UUID para desempatar. A janela corrente é reconstruída de REGISTROS. O último contato inclui eventos parciais. A data da última revisão completa conta atividades de revisão concluídas, mesmo se a pessoa optou por não avaliar a recordação. Eventos mistos permanecem no histórico da sessão.

1. O primeiro contato completo abre uma oportunidade no nível 1 a partir da data informada. Um primeiro contato parcial fica em aprendizagem e aguarda um contato completo. Um diagnóstico completo com evidência representativa, recordação favorável e justificativa pode começar nos níveis 2 a 4.
2. Uma revisão parcial preserva nível e datas. Uma avaliação incompleta pode sinalizar reforço, mesmo quando a janela é preservada. Um registro sem recordação avaliada preserva o ciclo existente.
3. Uma revisão completa com esquecimento reduz dois níveis. Uma recordação parcial reduz um. O piso é 1. O recuo também pode ocorrer antes da abertura. Esquecimento completo com reinício explicitamente justificado pode retornar ao primeiro nível.
4. Recuperação satisfatória antes da abertura preserva nível e datas. A partir da abertura, recordação fácil permite subir um nível. Recordação com esforço mantém o nível, salvo quando duas avaliações completas, representativas e favoráveis em dias distintos sustentam avanço. Um pedido explícito de avanço duplo exige justificativa, recordação fácil, janela anterior ultrapassada e evidência representativa. O teto é 8.
5. A nova janela parte da data real da avaliação. Um limite opcional de manutenção restringe os dois extremos e mantém abertura menor ou igual ao encerramento. Por exemplo, um teto individual de 90 dias em nível 7 produz uma oportunidade no dia 90.
6. A passagem do tempo muda a descrição da janela. Nenhum nível, data ou classificação é regravado apenas por abrir o aplicativo.

A versão e o limite utilizados ficam em cada registro. As janelas registram o estado anterior, o resultado e a razão. Uma nova versão das regras exige uma chave própria no motor, testes e documentação. Registros de uma versão desconhecida devem interromper o cálculo, permitindo atualização do aplicativo. Correções intencionais reconstruem a sequência afetada e guardam a alteração em AUDITORIA.

## Evidências e situação

Leitura completa sem avaliação resulta em “Estudada, ainda não avaliada”. Conhecimento prévio relatado e autoavaliação isolada têm confiabilidade inicial. Evidências representativas incluem explicação sem consulta, recordação ativa, casos discutidos e séries de questões direcionadas. Um acerto isolado ou uma atividade mista não comprova domínio individual.

O domínio suficiente exige recuperação favorável em intervalo relevante, aplicação e compreensão satisfatórias, evidência representativa, objetivos essenciais demonstrados quando cadastrados e ausência de erro aberto. Consolidação exige avaliações qualificadas favoráveis em datas distintas e intervalo de pelo menos 30 dias entre as extremidades da série. Escassez de evidência mantém a unidade em avaliação ou consolidação. Desempenho insuficiente, inclusive em aplicação, pode recolocar um conhecimento em recuperação. Objetivos e erros descrevem o estado atual e seus ajustes ficam em auditoria.

## Prioridades e metodologia

| Classe | Condição típica |
| --- | --- |
| P1 | Erro importante aberto ou lacuna em conteúdo essencial ou de alto impacto. |
| P2 | Recuperação, primeira avaliação ou expansão relevante. Uma área com unidades essenciais e histórico distante também pode receber atenção. |
| P3 | Oportunidade de consolidação ou continuidade de estudo parcial. |
| P4 | Manutenção de conhecimento com evidência de domínio. |
| P5 | Aprofundamento opcional. |

O ajuste manual requer justificativa. Pausa e arquivamento excluem o ramo das recomendações comuns. A hierarquia identifica a área de cada unidade. O mapa é parcial, então cobertura sempre informa o denominador de unidades cadastradas. Importância para a prova e importância clínica são independentes e admitem o valor desconhecido.

O modo expansão seleciona conteúdos em aquisição. Revisão prioriza unidades que já iniciaram o ciclo. Questões sugere avaliação dirigida. O modo estratégico ordena as recomendações por classe, janela e nome. Uma revisão surpresa pode ser solicitada entre unidades dominadas, começando pelas avaliadas há mais tempo. Os métodos sugeridos consideram a evidência disponível, incluindo esquecimento, conceitos confundidos e dificuldade de aplicação.

## Exemplos reproduzíveis

- Em 01/03 um estudo completo inicia o nível 1 com janela de 02/03 a 04/03. Uma revisão parcial em 02/03 mantém essas datas.
- Uma revisão completa com recordação fácil em 04/03 eleva ao nível 2. A próxima janela vai de 08/03 a 11/03. Uma revisão fácil em 06/03 mantém a janela original.
- Uma revisão completa em 15/03 com esquecimento volta ao nível 1 e abre a janela de 16/03 a 18/03.
- Uma sessão com duas atividades e um total diário de 80 minutos soma 80 minutos. Um simulado misto afeta o total ponderado de questões e conserva os ciclos individuais.
