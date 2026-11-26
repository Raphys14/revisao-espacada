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
- 23 testes automatizados aprovados. Abrangem regras de revisão, hierarquia, correção, questões, prioridade, backup e integração Sheets simulada, inclusive expiração, conflito e resposta perdida após gravação.
- Playwright com Edge local aprovou navegação, prévia e confirmação de dois assuntos no mesmo dia, histórico e geração de auditoria em 1440 × 950 e 390 × 844.

## Pendências e limites

- Publicação aguarda um repositório GitHub deste projeto com acesso de escrita e GitHub Pages habilitado. O workspace não tinha remoto e o conector não encontrou o repositório correspondente.
- OAuth, permissões de uma planilha real, gravação de ponta a ponta e acesso do ChatGPT à mesma base aguardam a configuração descrita no README. A verificação automatizada dessas operações usou simulação.
- A agenda lista as próximas janelas em ordem de abertura. Uma vista de calendário em grade, gráficos históricos avançados de mudança de situação e edição de todos os campos de um lançamento pela interface ficam para evolução.
- Novas versões das regras e do esquema exigem mudanças documentadas no código. A restauração disponível é aditiva e validada. Não há migração automática entre versões.
- A comparação e a releitura reduzem conflitos. Google Sheets permite modificações simultâneas no intervalo entre verificação e gravação.
