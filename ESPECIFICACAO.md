# REVISÃO ESPAÇADA — ESPECIFICAÇÃO DEFINITIVA V1.0

## 1. MISSÃO DO PROJETO

Desenvolva uma aplicação web pessoal, interativa, moderna, responsiva, segura e visualmente refinada para gerenciamento de aprendizagem médica e revisão espaçada.

O nome do aplicativo será **REVISÃO ESPAÇADA**.

Sou médico, atuo em Medicina Intensiva e pretendo utilizar este sistema durante pelo menos 18 meses, inicialmente com foco na preparação para a prova de Título de Especialista em Medicina Intensiva (TEMI) em 2028.

O projeto deverá abranger toda a medicina, com prioridade para Medicina Intensiva.

Não quero simplesmente um gerenciador de revisões espaçadas. Quero um sistema estratégico de gerenciamento do conhecimento, capaz de acompanhar minha evolução, identificar lacunas, organizar conteúdos, preservar conhecimentos adquiridos e orientar minhas decisões de estudo.

O aplicativo deverá trabalhar em conjunto com um projeto separado no ChatGPT, também chamado REVISÃO ESPAÇADA.

Todas as especificações abaixo resultam de cinco etapas de planejamento. Preserve essas decisões durante o desenvolvimento.

---

## 2. PRINCÍPIOS FUNDAMENTAIS

O projeto deverá seguir cinco princípios:

### Eficiência

Maximizar a quantidade de conhecimentos relevantes adquiridos por hora estudada.

### Amplitude

Priorizar a cobertura dos conhecimentos essenciais de diferentes áreas antes de aprofundar excessivamente assuntos isolados.

### Retenção

Preservar os conhecimentos adquiridos utilizando revisões espaçadas adaptativas e avaliações periódicas.

### Competência

Valorizar a capacidade de compreender, recordar, diferenciar e aplicar conhecimentos em situações clínicas.

### Sustentabilidade

Manter o sistema simples, agradável e compatível com uma rotina irregular durante vários anos.

O aplicativo não deverá:

- Exigir estudos diários.
- Gerar uma dívida obrigatória de revisões atrasadas.
- Penalizar períodos sem estudo.
- Incentivar aprofundamentos desnecessários.
- Exigir preenchimento excessivo de informações.
- Confundir quantidade de estudo com qualidade do aprendizado.
- Confundir familiaridade com domínio.
- Priorizar somente assuntos pelos quais tenho maior interesse.

A simplicidade de utilização deverá prevalecer sobre a quantidade de funcionalidades.

---

## 3. ARQUITETURA TÉCNICA

Arquitetura escolhida:

- Aplicação web hospedada no GitHub Pages.
- Google Sheets privado como fonte oficial e persistente dos dados.
- Integração com Google Sheets API.
- Autorização segura mediante conta Google.
- ChatGPT conectado à mesma planilha por meio da integração com Google Drive.
- Publicação automatizada pelo GitHub Actions.

Tecnologias sugeridas:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Lucide Icons.
- Recharts ou biblioteca equivalente.
- Vitest para testes unitários.
- Playwright para testes de integração e interface.

Utilize versões estáveis e compatíveis das dependências. Tecnologias equivalentes poderão ser utilizadas quando houver justificativa técnica.

O aplicativo deverá:

- Funcionar em computadores, tablets e smartphones.
- Estar disponível pela internet sem depender do meu computador ligado.
- Ser facilmente atualizável.
- Priorizar serviços gratuitos e de baixa manutenção.
- Permitir milhares de registros de aprendizagem.
- Não depender de uma API paga de inteligência artificial.

A inteligência estratégica de aprendizagem continuará sendo fornecida principalmente pelo ChatGPT.

O site deverá utilizar regras locais e determinísticas para calcular prioridades, indicadores e janelas de revisão.

Não simule funcionalidades de inteligência artificial inexistentes.

Não utilize localStorage como fonte oficial ou único armazenamento permanente.

Utilize armazenamento local apenas quando necessário para preferências, cache não sensível ou rascunhos claramente identificados.

O Google Sheets deverá permanecer privado. O código público do aplicativo não deverá conter dados pessoais, registros de aprendizagem ou credenciais privadas.

Utilize Google Identity Services ou mecanismo OAuth apropriado para aplicações executadas no navegador.

Solicite o menor escopo de autorização possível, preferencialmente limitado ao arquivo autorizado pelo usuário, quando tecnicamente viável.

Não exponha tokens, client secrets ou chaves privadas no código-fonte.

Não confunda o identificador público de um cliente OAuth com uma credencial secreta.

Trate corretamente a expiração de tokens e a necessidade de nova autorização.

Caso exista uma limitação técnica relevante nessa arquitetura, informe-a e proponha uma solução que preserve o acesso do ChatGPT à mesma base de dados.

Não substitua silenciosamente a arquitetura aprovada.

---

## 4. IDENTIDADE VISUAL

Quero uma identidade visual clara, colorida, moderna, elegante e profissional.

O aplicativo deverá transmitir a sensação de um produto premium de produtividade e aprendizagem.

Características:

- Fundo branco ou cinza muito claro.
- Cores suaves e agradáveis.
- Cards com bordas arredondadas.
- Tipografia confortável.
- Ícones intuitivos.
- Gráficos limpos.
- Barras de progresso.
- Menus bem organizados.
- Excelente legibilidade.
- Espaçamento confortável.
- Animações discretas.
- Navegação rápida.
- Interface responsiva.
- Pouca poluição visual.

Paleta sugerida:

- Fundo principal: #F6F8FC
- Cards: #FFFFFF
- Texto principal: #263449
- Texto secundário: #7C8799
- Azul: #7298CF
- Verde: #68AA8E
- Lilás: #B2A1D3
- Laranja: #DFA974
- Amarelo: #E3C66D
- Vermelho suave: #D97979

Utilize cores semanticamente consistentes em todo o aplicativo.

Não dependa exclusivamente da cor para comunicar informações. Combine cores, textos e ícones.

Garanta contraste adequado, acessibilidade por teclado e boa experiência em telas pequenas.

O idioma padrão deverá ser português brasileiro.

Utilize datas no formato visual DD/MM/AAAA, mantendo internamente um padrão consistente e interoperável.

---

## 5. NAVEGAÇÃO PRINCIPAL

O aplicativo deverá possuir seis telas principais.

### 1. Início

Dashboard geral, prioridades, recomendações e indicadores.

### 2. Conhecimentos

Banco de assuntos, mapa geral da medicina, hierarquia, etiquetas, objetivos essenciais e fila de aprendizagem.

### 3. Revisões

Janelas flexíveis, prioridades, necessidades de recuperação, consolidação e manutenção.

### 4. Registrar

Registro rápido de aprendizagem, registro detalhado opcional, avaliações diagnósticas, questões e simulados.

### 5. Histórico

Histórico de estudos, evolução individual dos conhecimentos e caderno de erros.

### 6. Estatísticas

Análise de desempenho, cobertura do conteúdo, gráficos e auditorias mensais.

Configurações, segurança, backup e conexão com Google deverão ficar em um menu secundário.

No computador, utilize preferencialmente uma barra lateral elegante.

No celular, utilize uma navegação compacta e confortável, mantendo acesso rápido ao registro de estudos.

Não crie uma página separada para cada pequena funcionalidade.

---

## 6. DASHBOARD PRINCIPAL

O dashboard deverá apresentar uma visão estratégica da aprendizagem.

Indicadores principais:

- Horas totais estudadas.
- Horas estudadas no mês.
- Dias com estudo.
- Unidades cadastradas.
- Unidades estudadas.
- Unidades ainda não estudadas.
- Unidades com domínio suficiente.
- Unidades consolidadas.
- Revisões oportunas.
- Lacunas prioritárias.
- Questões realizadas.
- Taxa de acertos.
- Erros importantes ainda não resolvidos.

Seções sugeridas:

- O que merece minha atenção.
- Próximas prioridades.
- Continuar aprendizagem.
- Revisões oportunas.
- Áreas negligenciadas.
- Evolução mensal.
- Distribuição das atividades por finalidade.
- Cobertura dos conhecimentos essenciais.

Diferencie claramente:

- Conteúdo estudado.
- Conteúdo avaliado.
- Conteúdo dominado.
- Conteúdo consolidado.

Não utilize porcentagens arbitrárias como se fossem medidas científicas de domínio.

Caso uma área ainda não tenha sido suficientemente detalhada, informe que sua cobertura é desconhecida ou parcialmente mapeada.

Não considere uma área completamente estudada apenas porque todas as unidades atualmente cadastradas foram estudadas.

Inclua botões de acesso rápido para:

- Registrar estudo.
- Adicionar assunto.
- Consultar prioridades.
- Consultar revisões.
- Continuar conteúdo parcialmente estudado.

Apresente estados vazios agradáveis quando ainda não houver registros.

---

## 7. MAPA GERAL DA MEDICINA

Crie um mapa geral de conhecimentos, abrangendo toda a medicina e priorizando Medicina Intensiva.

Utilize uma estrutura híbrida que combine:

- Especialidades.
- Sistemas orgânicos.
- Síndromes clínicas.
- Competências práticas.
- Etiquetas transversais.

Estrutura inicial sugerida:

### Respiratório

- Ventilação mecânica.
- Insuficiência respiratória.
- Síndrome do desconforto respiratório agudo.
- Doenças pulmonares.
- Monitorização respiratória.

### Cardiovascular

- Hemodinâmica.
- Choque.
- Arritmias.
- Insuficiência cardíaca.
- Síndromes coronarianas.
- Monitorização cardiovascular.

### Infectologia

- Sepse.
- Choque séptico.
- Microbiologia.
- Antibioticoterapia.
- Resistência bacteriana.
- Infecções específicas.
- Controle de infecções.

### Renal e metabólico

- Lesão renal aguda.
- Doença renal crônica.
- Terapia renal substitutiva.
- Distúrbios hidroeletrolíticos.
- Distúrbios acidobásicos.

### Neurologia

- Neurointensivismo.
- Coma.
- Convulsões.
- Doenças cerebrovasculares.
- Hipertensão intracraniana.
- Sedação e analgesia.

### Demais áreas

- Hematologia.
- Hemoterapia.
- Gastroenterologia.
- Hepatologia.
- Endocrinologia.
- Nutrição.
- Toxicologia.
- Imunologia.
- Oncologia.
- Outras especialidades médicas.

### Competências transversais

- Raciocínio clínico.
- Farmacologia.
- Procedimentos.
- Reanimação cardiopulmonar.
- Medicina baseada em evidências.
- Segurança do paciente.
- Ética médica.
- Cuidados paliativos.
- Gestão de terapia intensiva.

Essa estrutura inicial é provisória e editável.

Não a apresente como conteúdo programático oficial do TEMI.

Permita expansão, reorganização e importação de novos temas.

Não cadastre previamente centenas de subtemas detalhados.

---

## 8. HIERARQUIA E UNIDADES DE APRENDIZAGEM

Utilize uma hierarquia flexível:

Área → Tema → Capítulo ou subtema → Unidade de aprendizagem.

Exemplo:

Medicina Intensiva
- Ventilação mecânica
  - Mecânica respiratória
    - Complacência e resistência
    - Driving pressure
    - Pressão transpulmonar
    - Stress e strain
  - Lesão pulmonar induzida pela ventilação
    - Mecanismos da VILI
    - Ventilação protetora
  - Ventilação na DPOC
    - Auto-PEEP
    - Hiperinsuflação dinâmica
    - Ajustes ventilatórios

Uma unidade de aprendizagem corresponde a um conjunto coerente de conhecimentos que pode ser estudado ou revisado em uma sessão plausível.

Não obrigue todos os assuntos a possuir a mesma profundidade hierárquica.

Implemente fragmentação progressiva:

- Começar com um mapa geral.
- Detalhar conteúdos conforme forem estudados.
- Permitir dividir unidades muito extensas.
- Permitir agrupar conteúdos relacionados.
- Preservar o histórico durante reorganizações.
- Evitar fragmentação excessiva.
- Não transformar cada informação isolada em uma unidade.

Permita expandir e recolher os elementos da hierarquia.

Um conteúdo poderá pertencer a diferentes áreas por meio de etiquetas, mantendo um único identificador e histórico.

Somente unidades efetivamente revisáveis deverão possuir ciclos individuais de revisão.

Áreas, temas e capítulos superiores deverão apresentar informações agregadas, evitando ciclos duplicados.

Ao dividir uma unidade, preserve os registros originais e a relação entre as unidades resultantes.

Não distribua automaticamente avaliações antigas entre novos subtemas sem evidência de que eles foram efetivamente avaliados.

---

## 9. BANCO DE CONHECIMENTOS

Crie um banco de conhecimentos com:

- Cadastro rápido.
- Edição individual.
- Cadastro em massa.
- Busca instantânea.
- Pesquisa por etiquetas.
- Filtros.
- Ordenação.
- Favoritos.
- Pausa temporária.
- Arquivamento.
- Detecção de possíveis duplicidades.
- Reorganização hierárquica.

Ao adicionar um assunto, exigir inicialmente apenas seu nome e sua localização na hierarquia.

Todos os demais campos deverão ser opcionais ou preenchidos progressivamente.

Cada unidade poderá conter:

- Identificador único e permanente.
- Nome.
- Identificador do conteúdo superior.
- Etiquetas.
- Data de cadastro.
- Data do primeiro estudo registrado.
- Data do último contato.
- Data da última revisão completa.
- Dificuldade percebida.
- Última recordação avaliada.
- Compreensão.
- Aplicação prática.
- Situação de aprendizagem.
- Evidências de domínio.
- Confiabilidade do domínio.
- Importância clínica.
- Importância para a prova.
- Profundidade necessária.
- Nível atual de retenção.
- Início da janela de revisão.
- Fim da janela de revisão.
- Prioridade atual.
- Justificativa da prioridade.
- Objetivos essenciais, quando aplicáveis.
- Erros associados.
- Observações opcionais.
- Estado ativo, pausado ou arquivado.

Indicadores derivados do histórico não deverão exigir preenchimento manual duplicado.

Permita cadastrar assuntos que já conheço antes de iniciar o projeto.

Diferencie conhecimento prévio relatado de conhecimento previamente avaliado.

---

## 10. FILA DE APRENDIZAGEM

Crie uma fila de assuntos que pretendo estudar futuramente.

Exemplo:

- Interpretação do tromboelastograma.
- Síndrome hepatorrenal.
- Indicações de ECMO.
- Hipertensão intracraniana.
- Síndrome de realimentação.

Esses assuntos poderão ser cadastrados rapidamente, sem gerar obrigação de revisão.

A fila não deverá necessariamente seguir a ordem cronológica de cadastro.

Sua priorização deverá considerar importância, lacunas de conhecimento e continuidade dos estudos.

Permita adiar assuntos indefinidamente ou arquivá-los sem perder o histórico.

Implemente a fila preferencialmente como uma visualização filtrada do banco de conhecimentos, evitando duplicação de dados.

---

## 11. QUATRO FINALIDADES ESTRATÉGICAS DA APRENDIZAGEM

Classifique cada atividade em uma das quatro finalidades:

### Expansão — azul

Aquisição de conhecimentos novos.

### Consolidação — lilás

Fortalecimento de conhecimentos recentemente adquiridos.

### Recuperação — laranja

Correção de lacunas, reaprendizagem e recuperação de conhecimentos esquecidos.

### Manutenção — verde

Preservação de conhecimentos suficientemente dominados.

A classificação deverá ser sugerida automaticamente quando houver informações suficientes, mas poderá ser corrigida manualmente.

Não confunda finalidade estratégica com metodologia.

Por exemplo, questões podem servir para expansão, consolidação, recuperação ou manutenção.

A distribuição dessas finalidades deverá ser adaptativa, sem porcentagens obrigatórias.

No início da preparação, poderá existir maior necessidade de expansão. Posteriormente, consolidação e manutenção poderão ocupar maior espaço.

Essas proporções deverão depender do histórico real.

---

## 12. SITUAÇÃO DE APRENDIZAGEM

Cada unidade deverá possuir uma situação de aprendizagem independente de seu nível de retenção.

Classificações:

1. Não estudada.
2. Conhecimento prévio ainda não avaliado.
3. Em aprendizagem.
4. Estudada, ainda não avaliada.
5. Em consolidação.
6. Necessita recuperação.
7. Domínio suficiente.
8. Consolidada.

Essas situações não constituem uma progressão irreversível.

Um conhecimento consolidado poderá retornar à recuperação quando houver esquecimento ou deficiência importante.

Pausa e arquivamento deverão ser estados administrativos separados, sem apagar a situação de aprendizagem anterior.

Não considere um conteúdo dominado apenas porque foi estudado.

---

## 13. DIFICULDADE PERCEBIDA

Classifique separadamente a dificuldade de compreender determinado conhecimento.

Opções:

- Fácil.
- Moderada.
- Difícil.
- Não avaliada.

A dificuldade deverá poder mudar conforme o aprendizado.

Não confunda dificuldade percebida com recordação.

Um assunto difícil pode estar fresco na memória. Um assunto fácil pode ter sido esquecido.

Utilize essa informação como fator secundário nas recomendações, sem permitir que uma percepção subjetiva se sobreponha automaticamente ao desempenho demonstrado.

---

## 14. RECORDAÇÃO SEM CONSULTA

Classificações:

- Não consegui lembrar.
- Lembrei parcialmente.
- Lembrei com esforço.
- Lembrei facilmente.
- Não avaliada.

A recordação deverá ser preferencialmente avaliada após tentativa de recuperação ativa do conhecimento, sem consulta.

O aplicativo deverá distinguir:

- Recordação avaliada imediatamente após o estudo.
- Recordação avaliada após um intervalo prolongado.

Bom desempenho imediatamente após estudar um assunto não deverá produzir automaticamente uma janela extensa de revisão.

A ausência de avaliação não significa desempenho ruim ou bom.

Preserve valores desconhecidos como desconhecidos.

---

## 15. COMPREENSÃO E APLICAÇÃO PRÁTICA

Classificações:

- Insuficiente.
- Parcial.
- Satisfatória.
- Segura.
- Não avaliada.

Permita registrar compreensão e aplicação prática separadamente quando houver necessidade de detalhamento.

A interface rápida poderá apresentar uma avaliação resumida, desde que não invente informações individuais.

Permita registrar evidências:

- Autoavaliação.
- Explicação sem consulta.
- Recordação ativa.
- Questões.
- Casos clínicos.
- Aplicação prática discutida.
- Combinação de métodos.

A experiência clínica, isoladamente, não deverá ser considerada prova automática de domínio.

---

## 16. IDENTIFICAÇÃO DO TIPO DE DIFICULDADE

Quando houver evidências suficientes, permita identificar:

### Desconhecimento

O conteúdo ainda não foi aprendido.

Estratégia: aprendizagem inicial.

### Esquecimento

O conteúdo já foi compreendido, mas não consegue ser recuperado.

Estratégia: recordação ativa e revisão espaçada.

### Falta de compreensão

O conteúdo foi estudado, mas sua lógica não foi compreendida.

Estratégia: explicações, analogias e exemplos.

### Dificuldade de aplicação

A teoria é conhecida, mas não consegue ser aplicada corretamente.

Estratégia: casos clínicos e questões.

### Confusão entre conceitos

Conceitos conhecidos são frequentemente confundidos.

Estratégia: comparações e questões direcionadas.

Essa classificação poderá ser sugerida pelo ChatGPT ou por regras simples quando os dados forem suficientes.

Não exija seu preenchimento obrigatório.

Não realize inferências sem evidências.

---

## 17. CONFIABILIDADE DO DOMÍNIO

Diferencie minha impressão pessoal das evidências de conhecimento.

Classificações qualitativas:

- Não avaliada.
- Inicial.
- Moderada.
- Elevada.
- Consistente.

Exemplos:

- Autoavaliação isolada: confiabilidade inicial.
- Explicação sem consulta ou questões representativas: moderada.
- Aplicação correta em casos clínicos representativos: elevada para o conteúdo avaliado.
- Bom desempenho em diferentes avaliações espaçadas: consistente.

Essas classificações não representam probabilidades científicas de retenção.

Não converta essas categorias em porcentagens falsas de conhecimento.

Permita revisão e ajuste dessas classificações pelo ChatGPT ou pelo usuário.

---

## 18. OBJETIVOS ESSENCIAIS DE APRENDIZAGEM

Utilize objetivos essenciais somente em assuntos importantes ou complexos.

Exemplo: Auto-PEEP e hiperinsuflação dinâmica.

- Explicar o mecanismo de formação.
- Identificar nas curvas ventilatórias.
- Reconhecer consequências hemodinâmicas.
- Conhecer estratégias para redução da hiperinsuflação.
- Aplicar os conhecimentos em situações clínicas.

Permita cadastrar, editar e avaliar esses objetivos individualmente.

Classificações sugeridas:

- Não avaliado.
- Não demonstrado.
- Parcialmente demonstrado.
- Demonstrado.

Permita visualizar rapidamente os objetivos que precisam de reforço.

Não exija objetivos para todos os assuntos.

Não transforme automaticamente cada objetivo em uma unidade independente de revisão.

Um objetivo demonstrado poderá retornar à condição de reforço quando houver evidências de esquecimento.

---

## 19. PROFUNDIDADE NECESSÁRIA

Classifique conteúdos conforme a profundidade necessária.

### Essencial

Conhecimentos indispensáveis para a prática clínica ou para provas.

### Complementar

Conhecimentos relevantes que ampliam a compreensão.

### Aprofundamento

Detalhes especializados que podem ser adiados.

Priorize a cobertura dos conhecimentos essenciais antes de aprofundamentos excessivos.

Permita alterar essa classificação conforme a evolução dos objetivos profissionais.

O aplicativo deverá ajudar a identificar quando aprofundar determinado conteúdo provavelmente terá menor retorno do que estudar outra área importante.

---

## 20. DOMÍNIO SUFICIENTE

Meu objetivo não é saber absolutamente tudo sobre cada assunto.

Quero atingir um nível ótimo de conhecimento, compatível com minhas necessidades clínicas, profissionais e de preparação para provas.

O domínio suficiente deverá considerar:

- Compreensão dos conhecimentos essenciais.
- Capacidade de recordação sem consulta.
- Desempenho em questões representativas.
- Aplicação clínica.
- Objetivos essenciais, quando existentes.
- Qualidade das evidências disponíveis.

A consolidação deverá exigir evidências mais consistentes ao longo do tempo.

Não declare domínio suficiente com base exclusivamente em:

- Uma leitura.
- Uma aula.
- Uma autoavaliação.
- Uma questão isolada.
- Uma atividade imediatamente após o primeiro contato com o conteúdo.

Quando não houver informações suficientes, mantenha a situação de aprendizagem como não avaliada ou em consolidação.

O sistema poderá sugerir a classificação, mas o usuário e o ChatGPT poderão revisá-la.

---

## 21. AVALIAÇÕES DIAGNÓSTICAS

Permita registrar avaliações diagnósticas progressivas antes de estudar grandes temas.

Como já possuo experiência profissional em Medicina Intensiva, não quero reaprender desnecessariamente conteúdos que domino.

Possíveis resultados:

- Conhecimento insuficiente: aprendizagem direcionada.
- Conhecimento parcial: preencher lacunas específicas.
- Conhecimento satisfatório: ingressar no ciclo de consolidação ou manutenção, conforme as evidências.

Não exija uma avaliação inicial de toda a medicina.

As avaliações deverão ocorrer progressivamente, conforme avançarmos.

Não é necessário criar um banco próprio de questões para implementar essa funcionalidade.

O ChatGPT poderá realizar avaliações externamente e os resultados serão registrados no sistema.

---

## 22. ALGORITMO DE REVISÃO ESPAÇADA

Implemente uma escada adaptativa de oito níveis.

| Nível | Janela sugerida |
|---|---|
| 1 | 1–3 dias |
| 2 | 4–7 dias |
| 3 | 8–14 dias |
| 4 | 15–30 dias |
| 5 | 31–60 dias |
| 6 | 61–90 dias |
| 7 | 91–120 dias |
| 8 | 121–180 dias |

Essas janelas são flexíveis e representam períodos sugeridos, não prazos obrigatórios.

O algoritmo deverá ser simples, transparente, configurável, testável e versionado.

Trate-o como uma heurística inicial adaptativa, não como um algoritmo cientificamente validado para todos os conteúdos médicos.

### Regras iniciais de progressão

Um assunto recém-aprendido começa normalmente no nível 1.

Uma avaliação diagnóstica representativa poderá justificar ingresso em um nível intermediário, desde que a decisão seja explicitamente fundamentada.

Para revisões completas com recordação avaliada:

- Não conseguiu lembrar: retroceder dois níveis.
- Lembrou parcialmente: retroceder um nível.
- Lembrou com esforço: normalmente manter o nível; permitir avanço de um nível quando houver evidências consistentes e intervalo suficiente.
- Lembrou facilmente: avançar um nível quando o intervalo mínimo anterior tiver sido respeitado.
- Excelente desempenho após intervalo prolongado: permitir avanço excepcional de dois níveis mediante critérios adicionais ou aprovação fundamentada.

Nunca ultrapassar os limites da escada.

### Revisões precoces

Uma revisão antes do início da janela não deverá produzir avanço automático.

Se o desempenho for satisfatório, preservar a janela anterior quando apropriado, evitando que sucessivas revisões precoces adiem indefinidamente a avaliação de retenção.

Desempenho ruim poderá antecipar uma nova oportunidade de recuperação.

### Revisões parciais

Uma revisão parcial:

- Deverá ser registrada no histórico.
- Poderá gerar recomendações de reforço.
- Não deverá reiniciar a janela da unidade completa.
- Não deverá ser registrada como revisão completa.

### Recordação não avaliada

Não avançar automaticamente o nível de retenção.

Preservar a janela existente quando não houver evidência suficiente para modificá-la.

Para um conteúdo recém-aprendido, criar uma primeira oportunidade de avaliação sem classificá-lo como dominado.

### Assuntos essenciais

Permita estabelecer um limite máximo configurável de manutenção.

Sugestão inicial: 90 dias para conhecimentos essenciais selecionados.

Esse limite deverá ser aplicado de forma consistente, sem gerar janelas inválidas.

### Esquecimentos importantes

Permita retorno excepcional ao nível 1 quando houver esquecimento relevante ou risco de perda de conhecimentos essenciais.

Registre a justificativa.

### Datas

Para uma revisão completa que efetivamente reprograma o ciclo, calcule a próxima janela a partir da data real da avaliação.

Armazene separadamente:

- Data da última revisão completa.
- Data do último contato.
- Nível de retenção anterior.
- Nível de retenção resultante.
- Início da janela sugerida.
- Fim da janela sugerida.
- Versão do algoritmo.
- Motivo da alteração.

### Períodos sem estudo

Não desloque automaticamente todas as janelas para datas futuras.

Preserve o tempo real sem contato com o conteúdo.

Reorganize prioridades quando eu retornar aos estudos.

Nunca exija que todas as revisões acumuladas sejam realizadas imediatamente.

### Configurabilidade

Permita modificar futuramente:

- Intervalos.
- Regras de progressão.
- Regras de regressão.
- Limites de manutenção.
- Critérios de avanço excepcional.

Preserve as versões anteriores e não recalcule silenciosamente todo o histórico.

Documente todas as regras e decisões técnicas em ALGORITMO.md.

---

## 23. ESTADOS DAS JANELAS DE REVISÃO

Utilize classificações amigáveis:

- Revisão ainda não necessária.
- Próxima da janela.
- Janela ideal em andamento.
- Janela ultrapassada.
- Reforço prioritário.
- Aguardando primeira avaliação.
- Manutenção.
- Pausado.

Não utilize linguagem punitiva.

Uma janela ultrapassada significa que o conteúdo merece nova análise, não que exista uma dívida obrigatória.

Separe temporalidade da revisão, finalidade estratégica e prioridade.

Um assunto pode estar com a janela ultrapassada e continuar em prioridade baixa, dependendo de sua relevância e das demais necessidades.

---

## 24. SISTEMA DE PRIORIDADES P1–P5

Implemente cinco níveis de prioridade.

### P1 — Muito alta

Lacunas em conhecimentos essenciais, erros importantes ou deficiências conceituais de elevado impacto.

### P2 — Alta

Conhecimentos relevantes ainda não estudados, esquecimentos importantes ou áreas negligenciadas.

### P3 — Moderada

Consolidação de conhecimentos recentes e revisões oportunas.

### P4 — Baixa

Manutenção de conhecimentos suficientemente dominados.

### P5 — Opcional

Aprofundamentos e conteúdos de menor relevância.

A prioridade deverá considerar:

- Importância clínica.
- Importância para a prova.
- Profundidade necessária.
- Dificuldade percebida.
- Recordação.
- Aplicação prática.
- Confiabilidade do domínio.
- Erros importantes.
- Tempo desde o último contato.
- Janela de revisão.
- Cobertura dos conhecimentos essenciais.
- Áreas negligenciadas.
- Continuidade de aprendizagem.
- Conhecimentos necessários como pré-requisitos.

Implemente regras transparentes e determinísticas.

Cada prioridade deverá apresentar pelo menos uma justificativa compreensível.

Exemplos:

- Conteúdo essencial ainda não avaliado.
- Recordação insuficiente na última revisão.
- Erro importante recorrente.
- Área negligenciada.
- Boa oportunidade de consolidação.
- Conhecimento suficientemente dominado.
- Aprofundamento de menor retorno.

Não utilize pontuações arbitrárias como se fossem medidas cientificamente validadas.

Permita ajuste manual de prioridade, preservando sua justificativa.

Conteúdos pausados ou arquivados não deverão aparecer nas recomendações comuns.

---

## 25. IMPORTÂNCIA CLÍNICA E IMPORTÂNCIA PARA A PROVA

Utilize classificações independentes:

- Alta.
- Moderada.
- Baixa.
- Não avaliada.

Um assunto clinicamente importante não deverá ser negligenciado apenas porque é pouco cobrado em provas.

Não invente frequências de cobrança no TEMI.

Quando não houver evidências suficientes, mantenha a classificação de relevância para a prova como não avaliada.

Permita registrar opcionalmente a justificativa ou referência utilizada nessa classificação.

---

## 26. PLANEJAMENTO DE ESTUDOS

Minha rotina é irregular e não estudarei necessariamente todos os dias.

O planejamento deverá ocorrer somente quando solicitado.

Normalmente utilizarei o ChatGPT para informar minha disponibilidade e preferências.

Exemplo:

"Hoje tenho das 08h às 10h e das 12h às 14h. Quero revisar pela manhã e continuar estudando ventilação mecânica à tarde."

Considere:

- Disponibilidade informada.
- Preferências para o dia.
- Histórico de estudos.
- Lacunas.
- Prioridades.
- Janelas de revisão.
- Continuidade de assuntos parcialmente estudados.
- Disposição, quando informada.

Não determine:

- Duração individual de cada atividade.
- Horários internos para cada assunto.
- Horários de descanso.
- Intervalos obrigatórios.
- Metas diárias rígidas.

Apresente somente:

- Assuntos em ordem de prioridade.
- Finalidade estratégica.
- Metodologia recomendada.
- Justificativa.
- Conteúdos opcionais.

Respeite os blocos de horário que eu informar.

Permita combinar diferentes modalidades de estudo.

Implemente quatro modos principais:

### Modo revisão

Priorizar recuperação, consolidação e manutenção.

### Modo expansão

Priorizar conhecimentos novos e áreas pouco estudadas.

### Modo questões

Priorizar avaliação, prática e identificação de lacunas.

### Modo estratégico

Delegar a escolha de assuntos e metodologias ao sistema e ao ChatGPT.

Aceite também comandos livres, sem obrigar o uso desses modos.

Caso eu queira estudar repetidamente assuntos que já domino, o ChatGPT deverá insistir de forma fundamentada na importância de estudar conteúdos negligenciados.

Minha decisão final deverá ser respeitada.

O aplicativo não precisa interpretar linguagem natural mediante IA. Pode oferecer filtros, recomendações determinísticas e geração de textos para utilização no ChatGPT.

---

## 27. METODOLOGIAS DE APRENDIZAGEM

Permita registrar uma ou mais metodologias:

- Aprendizagem de conteúdo novo.
- Leitura orientada.
- Aula.
- Explicação.
- Recordação ativa.
- Revisão espaçada.
- Questões.
- Flashcards.
- Casos clínicos.
- Comparação de conceitos.
- Explicação sem consulta.
- Revisão de erros.
- Avaliação diagnóstica.
- Simulado.
- Aprendizagem durante prática médica.

A metodologia deverá ser adaptada à dificuldade identificada.

Exemplos:

- Conteúdo nunca estudado: aprendizagem inicial.
- Conteúdo mal compreendido: explicações e analogias.
- Conteúdo esquecido: recordação ativa.
- Conceitos confundidos: comparações.
- Dificuldade de aplicação: casos clínicos.
- Informações pontuais difíceis de memorizar: flashcards.
- Conteúdo aparentemente dominado: avaliação sem consulta.

Não imponha uma única metodologia.

Não exija integração com o projeto Professor Infinito.

Não desenvolva inicialmente um sistema próprio de flashcards ou banco de questões.

---

## 28. REVISÕES SURPRESA

Permita identificar ocasionalmente conhecimentos suficientemente dominados para avaliações surpresa.

Essas avaliações deverão ajudar a detectar:

- Excesso de confiança.
- Esquecimentos inesperados.
- Dificuldades de aplicação.
- Lacunas ocultas.

Não estabeleça uma frequência diária obrigatória.

Evite recomendar repetidamente o mesmo conhecimento.

Uma avaliação surpresa deverá poder ser registrada normalmente no histórico.

---

## 29. REGISTRO DE APRENDIZAGEM

Crie dois modos de registro:

### Registro rápido

Deverá ser a opção padrão.

Campos:

- Data.
- Tempo total de estudo do dia.
- Assunto.
- Atividade realizada.
- Recordação, quando avaliada.
- Dificuldade percebida.
- Progresso completo ou parcial.
- Questões realizadas e acertos, quando aplicável.
- Erros importantes ou dúvidas, opcionalmente.

### Registro detalhado

Disponibilize campos adicionais recolhidos:

- Compreensão.
- Aplicação prática.
- Tipo de dificuldade.
- Evidências de domínio.
- Objetivos essenciais avaliados.
- Observações.
- Finalidade estratégica.
- Outros detalhes pertinentes.

Permita adicionar múltiplos assuntos no mesmo registro diário.

Não exija preenchimento de todos os campos.

Não exija duração individual por assunto.

Registrar somente o tempo total de estudo do dia.

Não presuma desempenho a partir de campos vazios.

Não utilize respostas positivas como valores iniciais automáticos.

Quando houver campos de avaliação, utilizar "Não avaliada" como opção neutra, quando apropriado.

Permita aprendizagem registrada sem duração de estudo informada.

Implemente uma tela de prévia antes da confirmação de gravação.

---

## 30. QUESTÕES E SIMULADOS

Permita dois tipos de registro.

### Questões direcionadas

Exemplo:

20 questões de ventilação mecânica, 16 acertos.

### Questões mistas

Exemplo:

50 questões de Medicina Intensiva, 37 acertos.

Não obrigue a classificação individual de todas as questões.

Permita vincular erros importantes a unidades específicas quando identificados.

Não distribua automaticamente os resultados de questões mistas entre todos os assuntos.

Permita registrar avaliações diagnósticas e simulados.

Valide:

- Número de questões não negativo.
- Número de acertos não negativo.
- Número de acertos não superior ao total.

Calcule taxas agregadas utilizando o total de acertos dividido pelo total de questões, evitando médias simples de percentuais com amostras diferentes.

Não interprete automaticamente uma taxa de acertos como medida definitiva de domínio.

---

## 31. APRENDIZAGEM DURANTE A PRÁTICA MÉDICA

Permita registrar conhecimentos adquiridos durante plantões e atividades profissionais.

Exemplos:

- Discussão clínica.
- Consulta a diretrizes.
- Aprendizagem decorrente de dúvidas práticas.
- Revisão de mecanismos fisiopatológicos.
- Discussão de condutas.

Não exija que a aprendizagem tenha ocorrido em sessão formal de estudo.

Não registre informações identificáveis de pacientes.

Não considere automaticamente a experiência clínica como evidência definitiva de domínio.

Permita registrar essas atividades sem adicionar horas fictícias de estudo.

---

## 32. MODELO DE REGISTRO PARA O CHATGPT

Crie um botão "Copiar registro para o ChatGPT".

O texto deverá ser gerado com base nas informações fornecidas pelo usuário.

Modelo:

### FINALIZAÇÃO DO ESTUDO

Data:

Tempo total estudado hoje:

### ASSUNTO 1

Conteúdo:

Atividade: Estudo novo / Revisão / Questões / Flashcards / Caso clínico / Avaliação diagnóstica

Recordação sem consulta: Não lembrei / Parcialmente / Com esforço / Facilmente / Não avaliada

Dificuldade: Fácil / Moderada / Difícil / Não avaliada

Progresso: Completo / Parcial

Questões: ___ acertos de ___ questões

Erros importantes ou dúvidas:

### OUTROS ASSUNTOS

Repetir os campos anteriores quando necessário.

### ORIENTAÇÃO AO CHATGPT

Consulte meu histórico, analise meu desempenho e proponha as atualizações necessárias no banco de conhecimentos.

Sugira as próximas janelas flexíveis de revisão, identifique lacunas, avalie o domínio suficiente e classifique minhas prioridades.

Não invente informações ausentes.

Não duplique registros.

Não registre atividades que não foram efetivamente realizadas.

Apresente as alterações propostas e aguarde minha aprovação antes de modificar o sistema.

### Controle de duplicidade

O relatório deverá informar claramente se corresponde a:

- Um rascunho ainda não salvo.
- Um registro já salvo no Google Sheets.

Quando já estiver salvo, incluir os identificadores dos registros correspondentes.

O ChatGPT deverá poder analisar um registro existente sem necessariamente criar outro.

---

## 33. HISTÓRICO DE APRENDIZAGEM

Preserve todo o histórico.

Uma nova revisão não deverá sobrescrever as revisões anteriores.

Cada dia poderá possuir um registro de sessão com seu tempo total de estudo.

Cada sessão poderá possuir múltiplos registros vinculados aos respectivos conhecimentos.

Cada registro poderá conter:

- Identificador único.
- Identificador da sessão.
- Identificador da unidade, quando aplicável.
- Data.
- Atividade.
- Metodologia.
- Finalidade estratégica.
- Dificuldade.
- Recordação.
- Compreensão.
- Aplicação prática.
- Evidências de domínio.
- Progresso.
- Questões.
- Acertos.
- Erros associados.
- Nível anterior de retenção.
- Nível resultante de retenção.
- Janela anterior.
- Nova janela.
- Versão do algoritmo.
- Observações.
- Origem do registro.
- Data de criação.
- Data de alteração.

Permita corrigir lançamentos incorretos, preservando o histórico de alterações relevantes.

Evite dupla contagem de horas quando houver múltiplos registros no mesmo dia.

Ao acrescentar atividades a uma sessão existente, permita informar se a duração diária deve ser mantida, corrigida ou incrementada.

O padrão deverá ser preservar o total já registrado até que exista uma nova informação explícita.

---

## 34. HISTÓRICO INDIVIDUAL DOS CONHECIMENTOS

Ao clicar em uma unidade de aprendizagem, apresente sua trajetória.

Informações:

- Nome e hierarquia.
- Etiquetas.
- Situação atual.
- Prioridade.
- Justificativa.
- Dificuldade percebida.
- Última recordação.
- Confiabilidade do domínio.
- Importância clínica.
- Importância para a prova.
- Nível de retenção.
- Próxima janela.
- Número de revisões.
- Questões relacionadas.
- Objetivos essenciais.
- Erros associados.
- Histórico cronológico.
- Evolução das avaliações.

Utilize gráficos quando houver dados suficientes.

Se utilizar uma escala numérica para representar categorias ordinais de recordação, identifique claramente a correspondência das categorias.

Não apresente essa escala como porcentagem científica de memória.

Permita editar informações, pausar, retomar, subdividir ou arquivar o conhecimento.

---

## 35. CADERNO DE ERROS

Crie um caderno de erros integrado ao histórico.

Registrar somente erros importantes ou recorrentes.

Campos:

- Identificador.
- Conhecimento relacionado.
- Data da ocorrência.
- Descrição do erro.
- Conceito correto.
- Tipo de dificuldade.
- Número de recorrências.
- Última ocorrência.
- Situação.
- Observações.

Situações:

- Pendente.
- Em reforço.
- Resolvido.

Permita vincular múltiplas ocorrências ao mesmo erro.

Permita transformar um erro recorrente em uma unidade específica de aprendizagem, quando necessário.

Não exija cadastro de todos os erros cometidos.

Não considere um erro resolvido apenas porque sua resposta correta foi consultada. Permita registrar evidências de correção.

---

## 36. ESTATÍSTICAS

Desenvolva gráficos úteis, claros e interpretáveis.

Indicadores e gráficos:

- Horas de estudo por semana e mês.
- Dias estudados.
- Evolução mensal de questões.
- Taxa de acertos.
- Distribuição das atividades por área.
- Distribuição por metodologia.
- Distribuição por finalidade estratégica.
- Evolução das avaliações de recordação.
- Evolução das situações de aprendizagem.
- Conhecimentos com domínio suficiente.
- Conhecimentos consolidados.
- Áreas negligenciadas.
- Erros importantes recorrentes.
- Cobertura dos conhecimentos essenciais cadastrados.
- Mapa de calor dos dias estudados.
- Visualização de janelas futuras de revisão.

Não calcule horas por especialidade ou assunto, pois registrarei apenas o tempo total diário.

A distribuição por área deverá utilizar registros de aprendizagem ou unidades estudadas, deixando explícito o denominador utilizado.

Não confunda cobertura do mapa com domínio real da medicina.

Não utilize sequências obrigatórias de dias consecutivos.

Não utilize gamificação punitiva.

Disponibilize filtros por período, área e tipo de atividade.

---

## 37. AUDITORIA MENSAL DE APRENDIZAGEM

Permita consultar auditorias mensais quando solicitado.

A auditoria deverá apresentar:

- Tempo total estudado.
- Dias de estudo.
- Novos conhecimentos adquiridos.
- Revisões realizadas.
- Evolução da recordação.
- Evolução das avaliações.
- Conhecimentos que passaram a domínio suficiente.
- Áreas negligenciadas.
- Áreas com concentração excessiva de atividades.
- Erros recorrentes.
- Desempenho em questões.
- Cobertura dos conteúdos essenciais.
- Prioridades futuras.
- Recomendações estratégicas.

Diferencie fatos observados de inferências.

Não determine que uma metodologia é superior apenas porque houve associação com resultados melhores em registros não comparáveis.

Permita copiar ou exportar um resumo estruturado para análise pelo ChatGPT.

Não programe auditorias obrigatórias.

---

## 38. GOOGLE SHEETS — ESTRUTURA DE DADOS

A planilha deverá ser a fonte oficial dos dados.

Utilize abas estruturadas e facilmente interpretáveis por humanos e pelo ChatGPT.

Estrutura inicial:

### CONTEUDOS

Identificadores, hierarquia, etiquetas, classificações e estado atual dos conhecimentos.

### SESSOES

Identificadores, datas e tempo total diário de estudo.

### REGISTROS

Histórico individual das atividades de aprendizagem, avaliações e revisões.

### OBJETIVOS

Objetivos essenciais e seus respectivos conhecimentos.

### ERROS

Erros importantes e recorrentes.

### CONFIGURACOES

Parâmetros, versões do algoritmo e versão do esquema de dados.

### AUDITORIA

Histórico de alterações relevantes, correções e mudanças administrativas.

Defina o esquema exato em DADOS.md.

Utilize:

- Identificadores UUID ou equivalentes.
- Cabeçalhos estáveis.
- Datas padronizadas.
- Valores de classificação consistentes.
- Relacionamentos explícitos.
- Validação de dados.
- Campos opcionais bem definidos.
- Versionamento do esquema.
- Identificadores de registros imutáveis.

Não utilize a posição da linha como identidade permanente de um conhecimento.

Evite células mescladas nas tabelas de dados.

Utilize filtros, formatação condicional, cabeçalhos fixos e menus suspensos para tornar a edição manual agradável.

Diferencie visualmente campos editáveis de campos derivados.

O Google Sheets deverá continuar utilizável diretamente, mesmo sem acessar o site.

Se houver informações derivadas armazenadas em CONTEUDOS, trate REGISTROS como a fonte histórica das avaliações.

Defina como reconstruir o estado atual após correções no histórico.

Evite manter múltiplas fontes concorrentes para a mesma informação.

---

## 39. INTEGRAÇÃO COM O CHATGPT

Utilizarei um projeto separado no ChatGPT chamado REVISÃO ESPAÇADA.

O ChatGPT deverá poder consultar e modificar a planilha mediante autorização disponível em sua integração com Google Drive.

Fluxo esperado:

1. Informo ao ChatGPT que pretendo estudar.
2. O ChatGPT consulta o histórico e os conhecimentos.
3. O ChatGPT sugere assuntos e metodologias.
4. Realizo os estudos.
5. Informo meu desempenho.
6. O ChatGPT apresenta uma proposta de atualização.
7. Aprovo ou corrijo a proposta.
8. O ChatGPT modifica a planilha.
9. O aplicativo reconhece as alterações.

Não exija integração paga com a API da OpenAI.

Não simule uma conexão direta com o ChatGPT que não exista.

O aplicativo e o ChatGPT deverão compartilhar:

- Esquema de dados.
- Identificadores.
- Classificações.
- Versões do algoritmo.
- Regras de revisão.
- Regras de priorização.

Documente exemplos concretos de leitura e gravação no Google Sheets para facilitar a utilização pelo ChatGPT.

O aplicativo deverá reconhecer atualizações realizadas diretamente na planilha.

O ChatGPT deverá consultar os dados atuais antes de propor alterações relevantes.

Atualizações realizadas pelo ChatGPT somente deverão ser efetivadas após minha aprovação.

Atualizações realizadas diretamente por mim no aplicativo poderão ser salvas após confirmação na própria interface.

---

## 40. SINCRONIZAÇÃO E CONSISTÊNCIA

Considere que o Google Sheets não é um banco de dados transacional tradicional.

Implemente estratégias adequadas para reduzir conflitos.

Requisitos:

- Leitura atualizada ao abrir o aplicativo.
- Atualização manual.
- Atualização ao retornar à aplicação, quando apropriado.
- Identificadores únicos.
- Operações idempotentes quando possível.
- Verificação de possíveis duplicidades.
- Comparação de versões antes de editar registros.
- Detecção de dados modificados externamente.
- Verificação após gravações importantes.
- Registros incrementais de aprendizagem.
- Tratamento seguro de falhas parciais.
- Exibição do estado de sincronização.

Não sobrescreva silenciosamente alterações mais recentes.

Quando detectar conflito, apresente as informações relevantes e permita resolução consciente.

Não prometa garantias transacionais que o Google Sheets não oferece.

Implemente verificações de integridade e mecanismos de reconciliação de dados.

Considere que o ChatGPT poderá modificar registros por um caminho diferente do aplicativo.

Documente como verificar e corrigir estados inconsistentes.

---

## 41. SEGURANÇA, BACKUP E PRIVACIDADE

Requisitos:

- Google Sheets privado.
- Autorização Google segura.
- Nenhuma senha ou credencial privada no GitHub.
- Nenhum registro pessoal incluído no código publicado.
- Tratamento de expiração de autorização.
- Exportação integral em JSON.
- Exportação em CSV por tabela.
- Importação validada.
- Prévia antes de importações.
- Verificação de duplicidades.
- Backup antes de migrações.
- Recuperação de dados documentada.
- Confirmação de operações destrutivas.
- Preferência por arquivamento.
- Versionamento do esquema.
- Migrações não destrutivas.
- Histórico de alterações relevantes.

Trate falhas de conexão de forma transparente.

Não informe que um registro foi salvo quando não houver confirmação de gravação.

Caso implemente rascunhos locais, deixe evidente que eles ainda não foram sincronizados.

Não armazene informações identificáveis de pacientes.

Se o site estiver publicamente acessível, garanta que nenhum dado privado seja disponibilizado antes da autorização adequada.

Teste a recuperação de um backup.

---

## 42. FUNCIONALIDADES EXPRESSAMENTE EXCLUÍDAS

Não implementar nesta versão:

- Controle de livros.
- Controle de páginas.
- Controle de cursos.
- Controle de aulas assistidas.
- Cronômetro de estudo.
- Pomodoro.
- Programação de descansos.
- Metas diárias obrigatórias.
- Sequência obrigatória de dias consecutivos.
- Medalhas.
- Gamificação punitiva.
- Sistema próprio de flashcards individuais.
- Banco próprio de milhares de questões.
- Registro obrigatório de cada erro.
- Inteligência artificial paga dentro do aplicativo.
- Integração obrigatória com Professor Infinito.
- Rede social.
- Compartilhamento público de desempenho.

O projeto deverá permanecer focado no gerenciamento do conhecimento.

Não reintroduza essas funcionalidades sem minha autorização.

---

## 43. EXPERIÊNCIA DE UTILIZAÇÃO

O aplicativo deverá permitir:

- Adicionar um assunto em poucos cliques.
- Pesquisar rapidamente qualquer conhecimento.
- Consultar prioridades.
- Registrar uma revisão facilmente.
- Registrar vários conteúdos simultaneamente.
- Consultar o histórico individual.
- Retomar conhecimentos parcialmente estudados.
- Identificar lacunas.
- Corrigir informações.
- Pausar conteúdos.
- Copiar registros para o ChatGPT.
- Exportar todos os dados.

Priorize a redução da carga de preenchimento.

Utilize campos opcionais, menus suspensos, atalhos, sugestões e informações derivadas automaticamente.

Mostre informações essenciais inicialmente.

Deixe detalhes avançados recolhidos ou acessíveis quando necessários.

Não transforme o aplicativo em um prontuário excessivamente complexo de estudos.

---

## 44. DOCUMENTAÇÃO PERMANENTE DO PROJETO

Crie e mantenha os seguintes arquivos no repositório:

### AGENTS.md

Instruções permanentes para agentes de programação e desenvolvimento.

### ESPECIFICACAO.md

Especificação funcional completa, incluindo todas as decisões aprovadas.

### ALGORITMO.md

Regras de revisão espaçada, prioridades, parâmetros, exceções, exemplos e versionamento.

### CHATGPT.md

Instruções permanentes para o projeto ChatGPT, incluindo:

- Missão.
- Consulta ao Google Sheets.
- Planejamento sob demanda.
- Priorização.
- Metodologias.
- Avaliação.
- Registro.
- Aprovação antes de alterações.
- Prevenção de duplicidades.
- Auditoria mensal.

### DADOS.md

Esquema completo das tabelas, tipos de dados, valores permitidos, relacionamentos e exemplos.

### TESTES.md

Checklist de validação funcional, segurança, sincronização e critérios de aceitação.

### README.md

Instalação, configuração, publicação, autorização Google, utilização, backup e recuperação.

### CHANGELOG.md

Histórico das mudanças relevantes.

Esses arquivos deverão permitir que o aplicativo seja mantido durante anos sem necessidade de rediscutir suas decisões fundamentais.

Mantenha documentação e implementação consistentes.

---

## 45. DESENVOLVIMENTO POR ETAPAS

Não tente implementar todas as funcionalidades de maneira superficial simultaneamente.

### ETAPA 1 — Fundação técnica

- Inspecionar o repositório disponível.
- Definir arquitetura.
- Criar estrutura do projeto.
- Configurar React, TypeScript e dependências.
- Implementar identidade visual.
- Criar navegação.
- Definir esquema de dados.
- Preparar integração com Google Sheets.
- Implementar autorização.
- Preparar publicação GitHub Pages.
- Implementar modo de demonstração identificado.
- Criar testes iniciais.

### ETAPA 2 — Núcleo funcional

- Banco de conhecimentos.
- Hierarquia flexível.
- Etiquetas.
- Mapa geral.
- Fila de aprendizagem.
- Cadastro e edição.
- Registro rápido.
- Registro detalhado.
- Histórico.
- Persistência real dos dados.

### ETAPA 3 — Inteligência estratégica

- Escada adaptativa de oito níveis.
- Prioridades P1–P5.
- Janelas flexíveis.
- Finalidades estratégicas.
- Situações de aprendizagem.
- Evidências de domínio.
- Objetivos essenciais.
- Recomendações determinísticas.
- Revisões parciais.
- Conteúdos pausados.
- Avaliações diagnósticas.

### ETAPA 4 — Visualização e análise

- Dashboard.
- Histórico individual.
- Caderno de erros.
- Estatísticas.
- Questões e simulados.
- Calendário de janelas.
- Mapa de calor.
- Auditoria mensal.
- Relatórios copiáveis para o ChatGPT.

### ETAPA 5 — Homologação

- Testes de integração.
- Segurança.
- Sincronização.
- Prevenção de duplicidades.
- Tratamento de falhas.
- Backup e recuperação.
- Responsividade.
- Publicação.
- Validação com dados de teste.

Implemente primeiro uma versão funcional de ponta a ponta, mesmo que algumas funcionalidades avançadas sejam acrescentadas posteriormente.

Não substitua funcionalidades reais por botões decorativos ou simulações sem identificação.

---

## 46. TESTES OBRIGATÓRIOS

Crie testes para:

### Algoritmo

- Todos os oito níveis.
- Progressão.
- Regressão.
- Limites inferiores e superiores.
- Revisões precoces.
- Revisões parciais.
- Recordação não avaliada.
- Assuntos recém-aprendidos.
- Limites de manutenção.
- Janelas ultrapassadas.
- Versionamento.

### Conhecimentos

- Cadastro.
- Edição.
- Hierarquia.
- Etiquetas.
- Duplicidades.
- Arquivamento.
- Pausa e retomada.
- Divisão de unidades.
- Preservação de histórico.

### Registros

- Múltiplos conteúdos no mesmo dia.
- Tempo total diário.
- Correção de registros.
- Questões direcionadas.
- Questões mistas.
- Avaliações diagnósticas.
- Campos desconhecidos.
- Erros recorrentes.

### Integração

- Autorização Google.
- Expiração de autorização.
- Leitura da planilha.
- Gravação.
- Alterações externas.
- Possíveis conflitos.
- Falhas de conexão.
- Duplicidades.
- Reconciliação de dados.

### Estatísticas

- Cálculo correto de horas.
- Ausência de dupla contagem.
- Taxa ponderada de acertos.
- Cobertura dos conhecimentos cadastrados.
- Separação entre domínio e cobertura.

### Interface

- Navegação.
- Formulários.
- Validação.
- Responsividade.
- Acessibilidade.
- Estados vazios.
- Estados de carregamento.
- Mensagens de erro.

### Backup

- Exportação.
- Importação.
- Validação.
- Recuperação.
- Preservação de identificadores.

Utilize testes unitários e testes de integração quando aplicáveis.

Não declare testes aprovados sem efetivamente executá-los.

---

## 47. CRITÉRIOS DE ACEITAÇÃO

O aplicativo estará apto para utilização real quando:

- A planilha permanecer privada.
- A autorização Google funcionar.
- O aplicativo funcionar no computador e no celular.
- For possível adicionar conhecimentos manualmente.
- For possível registrar múltiplos conteúdos no mesmo dia.
- O tempo diário não for duplicado.
- O histórico permanecer preservado.
- Revisões parciais não reiniciarem indevidamente a janela completa.
- O algoritmo calcular corretamente os oito níveis.
- As prioridades apresentarem justificativas.
- Conteúdos pausados deixarem de aparecer nas recomendações.
- Questões mistas não alterarem indevidamente o domínio individual.
- Registros duplicados forem identificados.
- Alterações feitas diretamente no Google Sheets aparecerem no aplicativo.
- Alterações feitas pelo aplicativo aparecerem no Google Sheets.
- O acesso pelo ChatGPT à mesma planilha for validado separadamente.
- Falhas de sincronização forem informadas.
- O backup puder ser exportado e recuperado.
- Nenhuma credencial privada estiver exposta.
- A documentação estiver completa.
- O aplicativo estiver publicado e acessível.

Não utilize dados fictícios como se fossem meus registros reais.

O modo de demonstração deverá permanecer claramente separado dos dados de produção.

---

## 48. REGRAS PARA O CODEX

Antes de implementar:

1. Inspecione o repositório existente.
2. Verifique os arquivos e tecnologias disponíveis.
3. Identifique possíveis limitações técnicas.
4. Registre as decisões de arquitetura.
5. Prepare um plano de implementação.
6. Crie a documentação permanente.

Durante a implementação:

- Preserve as decisões já aprovadas.
- Priorize funcionalidades reais.
- Utilize código limpo e modular.
- Evite complexidade desnecessária.
- Execute os testes.
- Corrija problemas identificados.
- Utilize commits organizados.
- Não remova dados existentes sem autorização.
- Não exponha credenciais.
- Não invente resultados de testes.
- Não altere silenciosamente a arquitetura escolhida.

Não interrompa o desenvolvimento para pedir minha opinião sobre detalhes técnicos menores que possam ser resolvidos com boas práticas.

Tome decisões técnicas razoáveis e documente-as.

Solicite minha intervenção somente quando realmente necessária, especialmente em:

- Autorizações de conta.
- Configurações OAuth que dependam de mim.
- Permissões do GitHub.
- Operações potencialmente destrutivas.
- Alterações relevantes nas decisões do produto.

Caso alguma etapa dependa de configuração manual, forneça instruções exatas, claras e em português.

Nunca solicite que eu compartilhe senhas ou credenciais privadas no chat.

---

## 49. ENTREGA FINAL

Entregue:

- Código-fonte completo.
- Aplicativo visualmente refinado.
- Interface responsiva.
- Banco de conhecimentos funcional.
- Integração real com Google Sheets.
- Esquema de dados.
- Modelo de planilha.
- Algoritmo documentado.
- Sistema de prioridades.
- Registro rápido.
- Histórico.
- Estatísticas.
- Caderno de erros.
- Relatórios para o ChatGPT.
- Exportação e recuperação.
- Testes executados.
- Documentação completa.
- Workflow de publicação.
- URL do aplicativo publicado, quando disponível.

Apresente também um relatório contendo:

- Funcionalidades implementadas.
- Funcionalidades ainda pendentes.
- Testes realizados.
- Resultados dos testes.
- Limitações conhecidas.
- Configurações que dependem da minha intervenção.

Não apresente funcionalidades como concluídas quando ainda forem protótipos.

---

## 50. ORDEM FINAL

Comece agora a implementação do projeto REVISÃO ESPAÇADA V1.0.

Utilize esta especificação como referência oficial.

Crie primeiro os arquivos permanentes de documentação e organize a arquitetura. Em seguida, implemente o aplicativo progressivamente, testando cada componente essencial.

Se houver acesso e permissões suficientes, prepare e realize a publicação pelo GitHub Pages.

Se alguma integração externa estiver bloqueada por falta de autorização, implemente as partes independentes, documente o bloqueio e forneça instruções para que eu realize a configuração necessária.

Não se limite a apresentar um plano ou sugerir códigos isolados: desenvolva efetivamente o projeto dentro das capacidades disponíveis.

Quero um aplicativo que eu consiga utilizar durante vários anos.

A prioridade não é impressionar pela quantidade de funcionalidades, mas construir um sistema bonito, inteligente, confiável, simples e sustentável.

Meu trabalho será estudar.

O trabalho do aplicativo será organizar, preservar e apresentar meu conhecimento.

O trabalho do ChatGPT será orientar estrategicamente minha aprendizagem.

Os três deverão funcionar de maneira integrada.