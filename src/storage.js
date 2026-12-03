import {OPTIONS} from './domain.js'

// File-level authorization. Credentials and personal records only live in memory.
export const SCHEMA_VERSION = '1.0'
export const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const COMMON = 'id versao criado_em alterado_em'
const columns = text => (COMMON + ' ' + text).split(' ')
export const SCHEMA = Object.freeze({
  CONTEUDOS: columns('nome pai_id tipo etiquetas estado previo favorito profundidade clinica prova referencia limite_dias prioridade_manual motivo_prioridade origem_id observacoes prerequisitos'),
  SESSOES: columns('data minutos'),
  REGISTROS: columns('sessao_id conteudo_id data atividade metodos finalidade progresso recordacao dificuldade compreensao aplicacao evidencias tipo_dificuldade questoes acertos escopo observacoes origem algoritmo nivel_entrada excecao justificativa objetivos_ids nivel_anterior nivel_resultante inicio_anterior fim_anterior inicio_janela fim_janela motivo_janela limite_aplicado'),
  OBJETIVOS: columns('conteudo_id descricao situacao'),
  ERROS: columns('conteudo_id data descricao conceito tipo_dificuldade recorrencias ultima_ocorrencia situacao evidencia observacoes'),
  CONFIGURACOES: columns('chave valor'),
  AUDITORIA: columns('tabela alvo_id acao antes depois'),
})
export const TABLES = Object.keys(SCHEMA)
const ARRAYS = new Set(['etiquetas','prerequisitos','metodos','evidencias','objetivos_ids'])
const OBJECTS = new Set(['antes','depois'])
const NUMBERS = new Set(['versao','minutos','limite_dias','questoes','acertos','nivel_entrada','nivel_anterior','nivel_resultante','limite_aplicado','recorrencias'])
const BOOLEANS = new Set(['previo','favorito'])
const DATES = new Set(['data','ultima_ocorrencia','inicio_anterior','fim_anterior','inicio_janela','fim_janela'])
const TYPES = ['area','tema','capitulo','unidade']
const blank = value => value === undefined || value === null || value === ''
const fail = message => { throw new Error(message) }
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value)
const stable = value => Array.isArray(value) ? value.map(stable) : plain(value)
  ? Object.fromEntries(Object.keys(value).sort().map(k => [k,stable(value[k])])) : value
const equal = (a,b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b))
function cellValue(key, value, location) {
  if (blank(value)) return ARRAYS.has(key) ? [] : ''
  if (ARRAYS.has(key) || OBJECTS.has(key)) {
    let parsed
    try { parsed = typeof value === 'string' ? JSON.parse(value) : value }
    catch { fail(location + ' exige JSON válido.') }
    if (ARRAYS.has(key) ? !Array.isArray(parsed) || parsed.some(x=>typeof x !== 'string') : !plain(parsed))
      fail(location + ' contém uma estrutura JSON inválida.')
    return parsed
  }
  if (NUMBERS.has(key)) {
    if (!['number','string'].includes(typeof value) || !/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)))
      fail(location + ' exige um inteiro não negativo.')
    return Number(value)
  }
  if (BOOLEANS.has(key)) {
    if (value === true || /^(true|verdadeiro)$/i.test(value)) return true
    if (value === false || /^(false|falso)$/i.test(value)) return false
    fail(location + ' exige verdadeiro ou falso.')
  }
  if (typeof value !== 'string') fail(location + ' exige texto.')
  if (DATES.has(key) && (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value))
    fail(location + ' exige data válida no formato AAAA-MM-DD.')
  if (['criado_em','alterado_em'].includes(key) && (!/^\d{4}-\d\d-\d\dT/.test(value) || !Number.isFinite(Date.parse(value)))) fail(location + ' exige um instante ISO.')
  return value
}
function normalizedRow(table, row) {
  if (!plain(row)) fail(table + ' contém uma linha inválida.')
  const extra = Object.keys(row).filter(key => !SCHEMA[table].includes(key))
  if (extra.length) fail(table + ' contém coluna desconhecida: ' + extra.join(', '))
  return Object.fromEntries(SCHEMA[table].map(key=>[key,cellValue(key,row[key],table+' '+(row.id || '(sem ID)')+' / '+key)]))
}
function requireFields(row, keys, title) {
  for (const k of keys) if (blank(row[k]) || (typeof row[k]==='string' && !row[k].trim())) fail(title+' exige '+k+'.')
}
function unique(rows, key, table) {
  const seen = new Set()
  for (const r of rows) {
    if (seen.has(r[key])) fail(table + ' contém ' + key + ' duplicado: ' + r[key])
    seen.add(r[key])
  }
}
export function validateState(db) {
  if (!plain(db) || Object.keys(db).some(k=>!TABLES.includes(k))) fail('Estrutura de tabelas desconhecida.')
  const state = {}
  for (const table of TABLES) {
    if (!Array.isArray(db[table])) fail('Tabela ausente: '+table)
    state[table] = db[table].map(row=>normalizedRow(table,row))
    for (const row of state[table]) {
      requireFields(row,['id','versao','criado_em','alterado_em'],table)
      if (row.versao < 1) fail('Versão de linha inválida em '+table+'.')
    }
    unique(state[table], 'id', table)
  }
  unique(state.SESSOES,'data','SESSOES')
  unique(state.CONFIGURACOES,'chave','CONFIGURACOES')
  if (state.CONFIGURACOES.find(x=>x.chave==='schema')?.valor !== SCHEMA_VERSION) fail('Versão do esquema incompatível. Consulte DADOS.md antes de migrar.')
  const content = new Map(state.CONTEUDOS.map(x=>[x.id,x]))
  const sessions = new Map(state.SESSOES.map(x=>[x.id,x]))
  const objectives = new Map(state.OBJETIVOS.map(x=>[x.id,x]))
  const unit = id => content.get(id)?.tipo==='unidade'
  for (const c of state.CONTEUDOS) {
    requireFields(c,['nome','tipo','estado'],'Conteúdo '+c.id)
    if (!TYPES.includes(c.tipo) || !['ativo','arquivado','pausado'].includes(c.estado)) fail('Classificação inválida para '+c.id+'.')
    if ((c.pai_id && !content.has(c.pai_id)) || (c.origem_id && !content.has(c.origem_id)) || c.prerequisitos.some(x=>!content.has(x))) fail('Vínculo de conteúdo inexistente em '+c.id+'.')
    if (c.pai_id && unit(c.pai_id)) fail('Uma unidade não pode ser pai de '+c.id+'.')
    const visited=new Set()
    for(let p=c;p;p=content.get(p.pai_id)){
      if(visited.has(p.id)) fail('Ciclo de hierarquia em '+c.id+'.')
      visited.add(p.id)
    }
    for(const key of ['clinica','prova']) if(c[key] && !['alta','moderada','baixa'].includes(c[key])) fail('Importância inválida em '+c.id+'.')
    if(c.profundidade && !['essencial','complementar','aprofundamento'].includes(c.profundidade)) fail('Profundidade inválida em '+c.id+'.')
    if(c.prioridade_manual && (!/^P[1-5]$/.test(c.prioridade_manual) || !c.motivo_prioridade)) fail('Ajuste de prioridade inválido em '+c.id+'.')
  }
  for (const s of state.SESSOES) {
    requireFields(s,['data'],'Sessão '+s.id)
    if(s.minutos>1440) fail('O tempo diário ultrapassa 24 horas.')
  }
  for (const r of state.REGISTROS) {
    requireFields(r,['sessao_id','data','atividade'],'Registro '+r.id)
    if(sessions.get(r.sessao_id)?.data!==r.data) fail('Data ou vínculo de sessão inválido no registro '+r.id+'.')
    if(r.conteudo_id && !content.has(r.conteudo_id)) fail('Conteúdo inexistente no registro '+r.id+'.')
    if(r.objetivos_ids.some(id=>objectives.get(id)?.conteudo_id!==r.conteudo_id)) fail('Objetivo inválido no registro '+r.id+'.')
    if(!blank(r.acertos) && (blank(r.questoes) || r.acertos>r.questoes)) fail('Contagem de questões inválida em '+r.id+'.')
    for(const key of ['nivel_entrada','nivel_anterior','nivel_resultante']) if(!blank(r[key]) && (r[key]<(key==='nivel_entrada'?1:0) || r[key]>8)) fail('Nível fora da escada em '+r.id+'.')
    for(const key of ['atividade','progresso','escopo','finalidade','recordacao','dificuldade','compreensao','aplicacao','tipo_dificuldade','excecao']) if(r[key] && !OPTIONS[key].includes(r[key])) fail('Classificação inválida: '+key+' em '+r.id+'.')
    for(const key of ['metodos','evidencias']) if(r[key].some(x=>!OPTIONS[key].includes(x))) fail('Classificação inválida: '+key+' em '+r.id+'.')
    if(r.escopo==='Mistas' ? (r.conteudo_id || r.objetivos_ids.length) : !r.conteudo_id) fail('Escopo e unidade incompatíveis no registro '+r.id+'.')
  }
  for (const row of state.OBJETIVOS) {
    requireFields(row,['descricao','conteudo_id'],'Objetivo '+row.id)
    if(!content.has(row.conteudo_id) || !OPTIONS.objetivo.includes(row.situacao)) fail('Conteúdo ou situação inválida no objetivo '+row.id+'.')
  }
  for(const row of state.ERROS){
    requireFields(row,['descricao','data'],'Erro '+row.id)
    if((row.conteudo_id && !content.has(row.conteudo_id)) || !OPTIONS.erro.includes(row.situacao)) fail('Conteúdo ou situação inválida no erro '+row.id+'.')
    if(row.situacao==='Resolvido' && !row.evidencia.trim()) fail('Erro resolvido exige evidência de correção.')
  }
  return state
}
function differences(table, oldRow, newRow) {
  return SCHEMA[table].filter(key=>!equal(oldRow[key],newRow[key]))
}
export function exportBackup(state, mode='production') {
  if(!['production','demo'].includes(mode)) fail('Modo de dados desconhecido.')
  return JSON.stringify({formato:'revisao-espacada',esquema:SCHEMA_VERSION,modo:mode,exportado_em:new Date().toISOString(),tabelas:validateState(state)},null,2)
}
export function previewImport(text, baseState, mode='production') {
  let backup
  try { backup=JSON.parse(text) } catch { fail('Arquivo JSON inválido.') }
  if(backup?.formato!=='revisao-espacada' || backup.esquema!==SCHEMA_VERSION) fail('Formato ou versão do backup incompatível.')
  if(backup.modo!==mode) fail('O modo do backup difere do modo da base aberta.')
  const state=validateState(baseState), imported=validateState(backup.tabelas)
  let added=0, unchanged=0
  const byTable={}
  for(const table of TABLES){
    const rows=new Map(state[table].map(r=>[r.id,r]))
    byTable[table]=0
    for(const row of imported[table]){
      const existing=rows.get(row.id)
      if(!existing){ state[table].push(row); added++; byTable[table]++; continue }
      if(!equal(existing,row) && !(table==='CONFIGURACOES' && existing.chave===row.chave && existing.valor===row.valor)) fail('Conflito no backup: '+table+' / '+row.id+'. Compare as versões antes de importar.')
      unchanged++
    }
  }
  return {state:validateState(state),added,unchanged,byTable}
}
export function exportCSV(table, state) {
  if(!TABLES.includes(table)) fail('Tabela desconhecida.')
  const rows=[SCHEMA[table],...validateState(state)[table].map(r=>SCHEMA[table].map(k=>r[k]))]
  const csv=value=>{
    let s=typeof value==='object' ? JSON.stringify(value) : String(value)
    if (/^\s*[=+@-]/.test(s) || /^[\t\r\n]/.test(s)) s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }
  return '\uFEFF'+rows.map(r=>r.map(csv).join(',')).join('\r\n')
}

const loadPromises = new Map()
function loadScript(url, ready) {
  if(ready()) return Promise.resolve()
  if(!loadPromises.has(url)){
    const promise=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      const finish=error=>{clearTimeout(timer); if(error){script.remove();reject(error)} else resolve()}
      const timer=setTimeout(()=>finish(new Error('Tempo excedido ao carregar o Google.')),20000)
      script.src=url; script.async=true; script.onload=()=>ready()?finish():finish(new Error('Biblioteca Google indisponível.'))
      script.onerror=()=>finish(new Error('Falha ao carregar o serviço Google. Verifique a conexão.'))
      document.head.append(script)
    }).catch(error=>{loadPromises.delete(url);throw error})
    loadPromises.set(url,promise)
  }
  return loadPromises.get(url)
}
export const prepareGoogle = () => loadScript('https://accounts.google.com/gsi/client',()=>globalThis.google?.accounts?.oauth2)
const sheetsURL='https://sheets.googleapis.com/v4/spreadsheets'
const mime='application/vnd.google-apps.spreadsheet'
const headColor={red:.89,green:.93,blue:.96}
const derivedColor={red:.87,green:.87,blue:.96}
const historical=new Set(['algoritmo','nivel_anterior','nivel_resultante','inicio_anterior','fim_anterior','inicio_janela','fim_janela','motivo_janela','limite_aplicado'])
const picklists={
  'CONTEUDOS.tipo':TYPES,'CONTEUDOS.estado':['ativo','pausado','arquivado'],
  'CONTEUDOS.profundidade':['essencial','complementar','aprofundamento'],
  'CONTEUDOS.clinica':['alta','moderada','baixa'],'CONTEUDOS.prova':['alta','moderada','baixa'],
  'CONTEUDOS.prioridade_manual':['P1','P2','P3','P4','P5'],
  ...Object.fromEntries(['atividade','progresso','escopo','finalidade','recordacao','dificuldade','compreensao','aplicacao','tipo_dificuldade'].map(k=>['REGISTROS.'+k,OPTIONS[k]])),
  'OBJETIVOS.situacao':OPTIONS.objetivo,'ERROS.situacao':OPTIONS.erro,'ERROS.tipo_dificuldade':OPTIONS.tipo_dificuldade,
}
function entered(value) {
  if(blank(value)) return {}
  if(typeof value==='boolean') return {userEnteredValue:{boolValue:value}}
  if(typeof value==='number') return {userEnteredValue:{numberValue:value}}
  return {userEnteredValue:{stringValue:typeof value==='string'?value:JSON.stringify(value)}}
}
export function sheetTemplate(initialState) {
  const state=validateState(initialState)
  return {
    properties:{title:'REVISÃO ESPAÇADA',locale:'pt_BR',timeZone:'America/Sao_Paulo'},
    sheets:TABLES.map((table,i)=>{
      const sheetId=i+1, keys=SCHEMA[table]
      const headers=keys.map(key=>({...entered(key),userEnteredFormat:{backgroundColor:historical.has(key)?derivedColor:headColor,textFormat:{bold:true},wrapStrategy:'WRAP'}}))
      const rows=state[table].map(row=>({values:keys.map(key=>entered(row[key]))}))
      const data={startRow:0,startColumn:0,rowData:[{values:headers},...rows],columnMetadata:keys.map(k=>({pixelSize:Math.max(125,k.length*10, ['id','criado_em','alterado_em','nome','descricao','motivo_janela'].includes(k)?250:0)}))}
      return {properties:{sheetId,title:table,gridProperties:{rowCount:Math.max(1000,rows.length+50),columnCount:keys.length,frozenRowCount:1}},
        basicFilter:{range:{sheetId,startRowIndex:0,startColumnIndex:0,endColumnIndex:keys.length}},data:[data]}
    })
  }
}
function formattingRequests(ids) {
  const requests=[]
  for(const table of TABLES){
    for(const [i,k] of SCHEMA[table].entries()){
      if(NUMBERS.has(k) || BOOLEANS.has(k)) continue
      requests.push({repeatCell:{range:{sheetId:ids[table],startRowIndex:1,startColumnIndex:i,endColumnIndex:i+1},cell:{userEnteredFormat:{numberFormat:{type:'TEXT'}}},fields:'userEnteredFormat.numberFormat'}})
    }
  }
  for(const [path,options] of Object.entries(picklists)){
    const [table,key]=path.split('.'), column=SCHEMA[table].indexOf(key)
    requests.push({setDataValidation:{range:{sheetId:ids[table],startRowIndex:1,startColumnIndex:column,endColumnIndex:column+1},rule:{condition:{type:'ONE_OF_LIST',values:options.map(userEnteredValue=>({userEnteredValue}))},strict:true,showCustomUi:true}}})
  }
  const column=SCHEMA.CONTEUDOS.indexOf('estado')
  requests.push({addConditionalFormatRule:{index:0,rule:{ranges:[{sheetId:ids.CONTEUDOS,startRowIndex:1,startColumnIndex:column,endColumnIndex:column+1}],booleanRule:{condition:{type:'TEXT_EQ',values:[{userEnteredValue:'pausado'}]},format:{backgroundColor:{red:1,green:.94,blue:.82}}}}}})
  return requests
}
function parseTables(ranges) {
  const state={},positions={}
  for(const [index,table] of TABLES.entries()){
    const values=ranges[index]?.values || [], keys=SCHEMA[table]
    if(!equal(values[0],keys)) fail('Cabeçalhos incompatíveis na aba '+table+'. Consulte DADOS.md. Nenhuma linha foi alterada.')
    const rows=[];positions[table]=new Map()
    for(let i=1;i<values.length;i++){
      const cells=values[i]
      if(!cells?.length || cells.every(blank)) continue
      if(cells.length>keys.length) fail('Coluna adicional com dados em '+table+'.')
      rows.push(Object.fromEntries(keys.map((k,j)=>[k,cells[j]])))
      positions[table].set(cells[0],i)
    }
    state[table]=rows
  }
  return {state:validateState(state),positions}
}
function conflict(table,id,fields,remote) {
  const error=new Error('Alteração externa em '+table+' / '+id+(fields.length?' ('+fields.join(', ')+')':'')+'. Atualize, compare e confirme uma nova proposta.')
  error.remote=remote; error.code='CONFLICT'; return error
}
function buildWrites(base, requested, live,positions,ids){
  const requests=[], wanted=[]
  for(const table of TABLES){
    const before=new Map(base[table].map(x=>[x.id,x]))
    const remote=new Map(live[table].map(x=>[x.id,x]))
    const next=new Map(requested[table].map(x=>[x.id,x]))
    const appends=[]
    for(const id of before.keys()) if(!next.has(id)) fail('Exclusão física de registros não é permitida. Use o arquivamento.')
    for(const row of requested[table]){
      const old=before.get(row.id), current=remote.get(row.id)
      if(old && equal(old,row)) continue
      wanted.push([table,row])
      if(current && equal(current,row)) continue // repeated save after an uncertain network reply
      if(old && (!current || !equal(old,current))) throw conflict(table,row.id,current?differences(table,old,current):[],live)
      if(!old && current) throw conflict(table,row.id,differences(table,row,current),live)
      if(!old){ appends.push({values:SCHEMA[table].map(k=>entered(row[k]))}); continue }
      if(row.versao<=old.versao || row.criado_em!==old.criado_em) fail('A edição precisa preservar a criação e incrementar a versão: '+table+' / '+row.id)
      for(const key of differences(table,old,row)){
        requests.push({updateCells:{start:{sheetId:ids[table],rowIndex:positions[table].get(row.id),columnIndex:SCHEMA[table].indexOf(key)},rows:[{values:[entered(row[key])]}],fields:'userEnteredValue'}})
      }
    }
    if(appends.length) requests.push({appendCells:{sheetId:ids[table],rows:appends,fields:'userEnteredValue'}})
  }
  // A concurrent addition with a different ID may collide on the logical session date.
  const merged=Object.fromEntries(TABLES.map(table=>[table,new Map(live[table].map(r=>[r.id,r]))]))
  for(const [table,row] of wanted) merged[table].set(row.id,row)
  validateState(Object.fromEntries(TABLES.map(t=>[t,[...merged[t].values()]])))
  return {requests,wanted}
}
export class GoogleStore {
  #token=''
  #expires=0
  #generation=0
  #saving=false
  constructor({clientId,apiKey,appId,spreadsheetId='',fetchImpl=globalThis.fetch.bind(globalThis)}={}){
    Object.assign(this,{clientId,apiKey,appId,spreadsheetId,fetchImpl})
  }
  get authorized(){return !!this.#token && Date.now()<this.#expires}
  async authorize(){
    if(!this.clientId) fail('Configure o ID público do cliente OAuth.')
    await prepareGoogle()
    const oauth=globalThis.google.accounts.oauth2, generation=this.#generation
    await new Promise((resolve,reject)=>{
      const client=oauth.initTokenClient({client_id:this.clientId,scope:SCOPE,include_granted_scopes:false,
        callback:r=>{
          if(generation!==this.#generation) return reject(new Error('Autorização cancelada.'))
          if(r.error || !r.access_token || !String(r.scope || '').split(' ').includes(SCOPE)) return reject(new Error('O Google não concedeu acesso ao arquivo.'))
          this.#token=r.access_token; this.#expires=Date.now()+Math.max(0,Number(r.expires_in)-30)*1000
          if(!this.authorized) return reject(new Error('A autorização expirou. Autorize novamente.'))
          resolve()
        },error_callback:()=>reject(new Error('Autorização interrompida. Abra a conexão novamente.'))})
      client.requestAccessToken({prompt:'select_account'})
    })
  }
  disconnect(){
    const token=this.#token; this.#generation++;this.#token='';this.#expires=0;this.spreadsheetId=''
    if(token) globalThis.google?.accounts?.oauth2?.revoke(token,()=>{})
  }
  #assertAuth(){ if(!this.authorized) fail('Autorização Google ausente ou expirada. Conecte novamente.') }
  async #request(url, method='GET',body){
    this.#assertAuth(); const generation=this.#generation
    const response=await this.fetchImpl(url,{method,cache:'no-store',headers:{Authorization:'Bearer '+this.#token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})})
    if(generation!==this.#generation) fail('Conexão encerrada.')
    if(response.status===401){this.#token='';fail('Autorização Google expirada. Conecte novamente.')}
    if(!response.ok){
      let detail=''
      try{detail=(await response.json()).error?.message || ''}catch{}
      fail('Google ('+response.status+'): '+(detail || 'Não foi possível confirmar a operação.'))
    }
    return response.json()
  }
  #url(){
    if(!this.spreadsheetId || !/^[\w-]+$/.test(this.spreadsheetId)) fail('Selecione uma planilha válida.')
    return sheetsURL+'/'+this.spreadsheetId
  }
  async #privacy(){
    this.#url()
    const file=await this.#request('https://www.googleapis.com/drive/v3/files/'+this.spreadsheetId+'?fields=id,mimeType,trashed,permissions(type)')
    if(file.trashed || file.mimeType!==mime) fail('Selecione uma planilha nativa e ativa do Google Sheets.')
    if(!Array.isArray(file.permissions) || !file.permissions.length || file.permissions.some(p=>!['user','group'].includes(p.type))) fail('Para usar esta base, verifique as permissões no Drive e configure o acesso geral como Restrito.')
  }
  async pick(){
    this.#assertAuth()
    if(!this.apiKey || !this.appId) fail('Configure a chave pública restrita do Picker e o número do projeto Google Cloud.')
    await loadScript('https://apis.google.com/js/api.js',()=>globalThis.gapi)
    await new Promise((resolve,reject)=>globalThis.gapi.load('picker',{callback:resolve,onerror:()=>reject(new Error('Falha ao abrir o seletor de planilha.')),timeout:20000,ontimeout:()=>reject(new Error('O seletor Google não respondeu.'))}))
    const picker=globalThis.google.picker, generation=this.#generation
    const id=await new Promise((resolve,reject)=>{
      const choose=new picker.PickerBuilder().setOAuthToken(this.#token).setDeveloperKey(this.apiKey).setAppId(this.appId).setOrigin(window.location.origin)
        .setTitle('Selecionar a base de revisão espaçada').addView(new picker.DocsView(picker.ViewId.SPREADSHEETS).setMimeTypes(mime))
        .setCallback(event=>{if(event.action===picker.Action.PICKED) resolve(event.docs[0].id);if(event.action===picker.Action.CANCEL) reject(new Error('Seleção cancelada.'))}).build()
      choose.setVisible(true)
    })
    if(generation!==this.#generation) fail('Conexão encerrada.')
    this.spreadsheetId=id; return id
  }
  async create(initialState){
    const template=sheetTemplate(initialState)
    if(initialState.SESSOES.length || initialState.REGISTROS.length || initialState.ERROS.length || initialState.AUDITORIA.length) fail('Crie um modelo limpo e use a importação validada para recuperar o histórico.')
    const result=await this.#request(sheetsURL,'POST',template)
    this.spreadsheetId=result.spreadsheetId
    const ids=Object.fromEntries(template.sheets.map(s=>[s.properties.title,s.properties.sheetId]))
    try {
      await this.#request(this.#url()+':batchUpdate','POST',{requests:formattingRequests(ids)})
      return await this.load()
    } catch(error){throw new Error('O arquivo '+this.spreadsheetId+' foi criado. Abra o mesmo arquivo para continuar. '+error.message)}
  }
  async #read(){
    await this.#privacy()
    const url=this.#url()
    const [meta,data]=await Promise.all([
      this.#request(url+'?fields=sheets(properties(sheetId,title))'),
      this.#request(url+'/values:batchGet?'+new URLSearchParams([...TABLES.map(t=>['ranges',"'"+t+"'"]),['valueRenderOption','UNFORMATTED_VALUE']]))
    ])
    const ids=Object.fromEntries(meta.sheets.map(s=>[s.properties.title,s.properties.sheetId]))
    if(TABLES.some(t=>ids[t]===undefined)) fail('Planilha incompatível. Consulte o modelo e DADOS.md.')
    return {...parseTables(data.valueRanges),ids}
  }
  async load(){ return (await this.#read()).state }
  async save(baseState,nextState){
    if(this.#saving) fail('Aguarde a operação em andamento.')
    this.#saving=true
    try{
      const base=validateState(baseState),next=validateState(nextState)
      const live=await this.#read()
      const {requests,wanted}=buildWrites(base,next,live.state,live.positions,live.ids)
      if(!requests.length) return live.state
      let writeError
      try{ await this.#request(this.#url()+':batchUpdate','POST',{requests}) } catch(error){writeError=error}
      let verified
      try { verified=await this.load() }
      catch(error){throw new Error('Gravação sem confirmação. Reconecte e confira os mesmos IDs antes de repetir. '+error.message)}
      const lookup=Object.fromEntries(TABLES.map(t=>[t,new Map(verified[t].map(r=>[r.id,r]))]))
      for(const [table,row] of wanted){
        if(!equal(lookup[table].get(row.id),row)){
          const e=new Error('Gravação sem confirmação em '+table+' / '+row.id+'. Atualize e compare antes de repetir. '+(writeError?.message || ''))
          e.remote=verified; throw e
        }
      }
      return verified
    } finally {this.#saving=false}
  }
}
