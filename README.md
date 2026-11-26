# REVISÃO ESPAÇADA
Aplicativo pessoal em português para aprendizagem médica. Use **Início**, **Conhecimentos**, **Revisões**, **Registrar**, **Histórico** e **Estatísticas**. O modo de demonstração contém dados fictícios em memória. A base oficial é uma planilha privada acessada pela conta Google.
## Execução
Use Node 24 e pnpm 11.25. Execute `pnpm install --frozen-lockfile`, `pnpm dev` e abra o endereço indicado. Para validar, execute `pnpm test` e `pnpm build`. Para servir a compilação, use `pnpm preview`.
## Conexão Google
1. No [Google Cloud Console](https://console.cloud.google.com/), crie ou escolha um projeto. Em **APIs e serviços → Biblioteca**, habilite Google Sheets API, Google Drive API e Google Picker API.
2. Em **Google Auth Platform**, configure marca e público. Para uso pessoal em teste externo, adicione sua conta à lista de usuários de teste. Em **Data Access**, selecione o escopo `https://www.googleapis.com/auth/drive.file`.
3. Em **Clients**, crie um cliente OAuth do tipo **Aplicativo da Web**. Cadastre a origem JavaScript exata, por exemplo `http://localhost:5173` e `https://SEU-USUARIO.github.io`, sem caminho do repositório. Copie o ID público do cliente.
4. Para abrir um arquivo existente com o Picker, crie uma chave de navegador restrita aos referenciadores usados e à Google Picker API, e copie o número do projeto no painel do Cloud.
5. Em **Configurações** no aplicativo, informe os identificadores públicos. Autorize sua conta e escolha abrir um arquivo compatível ou criar a primeira planilha pelo aplicativo. Confira o acesso geral **Restrito** no Drive. Se a autorização expirar, autorize novamente.
6. No projeto separado do ChatGPT, use CHATGPT.md e forneça o link da mesma planilha. Peça que leia os cabeçalhos e um registro de teste identificado. Compare os IDs. Antes de gravar pelo ChatGPT, confira a proposta e aprove. Atualize no site para verificar a leitura de volta.
## Publicação em GitHub Pages
Envie o código para seu repositório no GitHub, branch `main` ou `master`. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**. Em **Actions → Publicar no GitHub Pages**, execute o workflow ou envie um commit. A etapa de deploy informa a URL. Cadastre a origem publicada no cliente OAuth. Somente o site compilado é enviado ao Pages.
## Backup e recuperação
Em Configurações, exporte um JSON integral antes de qualquer migração. Guarde-o em local privado. Para recuperar, abra uma base compatível, selecione o JSON, examine a prévia e confirme. IDs coincidentes com dados diferentes exigem reconciliação manual. CSV serve para consulta por tabela. Em inconsistências, conserve um backup original, confira referências e registros de auditoria e corrija a planilha antes de reconectar.

Para recuperar em um arquivo vazio, envie `public/modelo-revisao-espacada.xlsx` ao Drive, abra-o no Google Sheets e salve como uma planilha nativa. Mantenha o acesso geral Restrito. Selecione a planilha nativa no aplicativo e restaure o JSON pela prévia. A opção **Criar planilha** prepara um mapa inicial. Para replicar um backup integral em outra base, prefira o modelo vazio.
## Referências
[Publicação do Vite](https://vite.dev/guide/static-deploy.html), [Google Picker](https://developers.google.com/workspace/drive/picker/guides/overview) e [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model).
