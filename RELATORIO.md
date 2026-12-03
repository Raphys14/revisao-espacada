# Entrega V1.0

## Implementado

- Aplicativo estático em português com Início, Conhecimentos, Revisões, Registrar, Histórico, Estatísticas e Configurações.
- Mapa inicial editável, fila, cadastro individual e em massa, busca, favoritos, etiquetas, pausa, arquivamento, objetivos e subdivisão com preservação do histórico.
- Registro de vários assuntos por dia com tempo diário único, prévia, avaliações diagnósticas, questões direcionadas ou mistas, caderno de erros e relatório copiável.
- Oito níveis adaptativos, janelas flexíveis, prioridades justificadas e modo de revisão surpresa. Aplicação e recordação avaliadas alimentam as classificações de domínio.
- Indicadores, gráfico de tempo diário, mapa de calor, distribuição das atividades, agenda de janelas e auditoria mensal copiável.
- Cliente Google com escopo por arquivo, seletor, criação do modelo, verificação de privacidade, detecção de alterações externas e releitura depois da gravação.
- Modelo de sete abas, exportação JSON e CSV, prévia validada da restauração e workflow para GitHub Pages.

## Validação

- TypeScript e compilação Vite concluídos.
- 24 testes automatizados aprovados. Abrangem regras de revisão, hierarquia, correção, questões, prioridade, backup e integração Sheets simulada, inclusive expiração, conexão nativa no navegador, conflito e resposta perdida após gravação.
- Playwright com Edge local aprovou navegação, calendário de revisão, prévia e confirmação de dois assuntos no mesmo dia, correção de um lançamento, evolução mensal e auditoria em 1440 × 950 e 390 × 844.
- Base oficial criada no Drive com acesso restrito ao proprietário. A leitura do esquema e a gravação do mapa inicial foram verificadas separadamente pelo conector Google Drive.
- Em 03/12/2026, o site publicado autenticou via OAuth em modo de teste, selecionou a base oficial e carregou seu mapa. A gravação do capítulo Mecânica respiratória em Ventilação mecânica foi confirmada pelo site e relida com a respectiva entrada de auditoria pelo conector.

## Pendências e limites

- Aplicativo publicado no GitHub Pages com implantação via GitHub Actions.
- A conexão em modo de teste está limitada à conta autorizada. Ao abrir uma nova sessão ou quando o token expirar, o Google pode solicitar nova autorização.
- O calendário mostra as janelas vigentes, inclusive as que abrem em meses futuros. A evolução de domínio é uma reconstrução mensal com os dados disponíveis. A correção de data vincula a atividade à sessão correta e preserva os totais diários registrados.
- Novas versões das regras e do esquema exigem mudanças documentadas no código. A restauração disponível é aditiva e validada. Não há migração automática entre versões.
- A comparação e a releitura reduzem conflitos. Google Sheets permite modificações simultâneas no intervalo entre verificação e gravação.
