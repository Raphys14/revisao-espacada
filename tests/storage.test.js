import {test} from 'node:test'
import assert from 'node:assert/strict'
import {GoogleStore,SCHEMA,SCHEMA_VERSION,SCOPE,TABLES,sheetTemplate,validateState,exportCSV,exportBackup,previewImport} from '../src/storage.js'
import {upsertContent,recordStudy,splitUnit,upsertError,correctRecord} from '../src/domain.js'

const date='2026-01-02T10:00:00.000Z'
const row=(id,fields)=>({id,versao:1,criado_em:date,alterado_em:date,...fields})
function empty(){
  return {...Object.fromEntries(TABLES.map(t=>[t,[]])),CONFIGURACOES:['schema','algoritmo'].map(k=>row(k,{chave:k,valor:SCHEMA_VERSION}))}
}
function sample(){
  let db=upsertContent(empty(),{id:'a',nome:'Respiratório',tipo:'area'})
  db=upsertContent(db,{id:'u',nome:'Mecânica',pai_id:'a'})
  return recordStudy(db,{data:'2026-01-15',minutos:45,registros:[{id:'r',conteudo_id:'u',atividade:'Revisão',progresso:'Completo',recordacao:'Não avaliada'}]})
}
function dataCell(cell){return cell?.userEnteredValue?Object.values(cell.userEnteredValue)[0]:''}
function googleMock(db){
  const template=sheetTemplate(db)
  const grids=Object.fromEntries(template.sheets.map(s=>[s.properties.title,s.data[0].rowData.map(r=>r.values.map(dataCell))]))
  let writes=0
  const flags={dropReply:false,failRead:false,deny:false,public:false,interfere:false,scope:SCOPE,expires:3600}
  const previous=globalThis.google
  globalThis.google={accounts:{oauth2:{initTokenClient:({callback,scope,include_granted_scopes})=>{
    assert.equal(scope,SCOPE);assert.equal(include_granted_scopes,false)
    return {requestAccessToken:()=>callback({access_token:'test-bearer',scope:flags.scope,expires_in:flags.expires})}
  },revoke:()=>{}}}}
  const json=(obj,status=200)=>({ok:status===200,status,json:async()=>obj})
  const fetchImpl=async(url,opts)=>{
    assert.equal(opts.headers.Authorization,'Bearer test-bearer')
    if(flags.deny)return json({},401)
    if(flags.failRead)throw Error('Sem rede')
    if(url.includes('/drive/v3/files/'))return json({mimeType:'application/vnd.google-apps.spreadsheet',permissions:[{type:flags.public?'anyone':'user'}]})
    if(url.includes('values:batchGet')) return json({valueRanges:TABLES.map(t=>({values:structuredClone(grids[t])}))})
    if(url.endsWith(':batchUpdate')){
      writes++
      for(const req of JSON.parse(opts.body).requests){
        if(req.appendCells){const {sheetId,rows}=req.appendCells; grids[TABLES[sheetId-1]].push(...rows.map(r=>r.values.map(dataCell)))}
        if(req.updateCells){const {start,rows}=req.updateCells;grids[TABLES[start.sheetId-1]][start.rowIndex][start.columnIndex]=dataCell(rows[0].values[0])}
      }
      if(flags.interfere) grids.CONTEUDOS.at(-1)[SCHEMA.CONTEUDOS.indexOf('nome')]='Alteração simultânea'
      if(flags.dropReply)throw Error('Resposta perdida após a gravação')
      return json({})
    }
    if(url.endsWith('/spreadsheets') && opts.method==='POST'){
      for(const sheet of JSON.parse(opts.body).sheets)grids[sheet.properties.title]=sheet.data[0].rowData.map(r=>r.values.map(dataCell))
      return json({spreadsheetId:'novo-arquivo'})
    }
    return json({sheets:template.sheets.map(s=>({properties:s.properties}))})
  }
  const store=new GoogleStore({clientId:'test-client',spreadsheetId:'arquivo',fetchImpl})
  return {grids,store,flags,writes:()=>writes,restore(){globalThis.google=previous}}
}
test('backup integral recupera IDs, histórico, relações e estados da região subdividida',()=>{
  let db=sample()
  db=correctRecord(db,'r',{observacoes:'Complemento'},'Correção solicitada')
  db=upsertError(db,{conteudo_id:'u',descricao:'Erro recorrente em mecânica'})
  db=splitUnit(db,'u',['Complacência','Resistência'])
  const backup=exportBackup(db),preview=previewImport(backup,empty())
  assert.deepEqual(preview.state,validateState(db))
  assert.equal(previewImport(backup,preview.state).added,0)
  assert.equal(preview.byTable.REGISTROS,1)
  assert.throws(()=>previewImport(backup,empty(),'demo'),/modo/)
  const edited=JSON.parse(backup);edited.tabelas.SESSOES[0].minutos++
  assert.throws(()=>previewImport(JSON.stringify(edited),db),/Conflito/)
})
test('validação rejeita data duplicada, vínculo órfão, escopo misto com unidade e versão desconhecida',()=>{
  let db=sample();db.SESSOES.push({...db.SESSOES[0],id:'outra'})
  assert.throws(()=>validateState(db),/duplicado/)
  db=sample();db.REGISTROS[0].sessao_id='ausente';assert.throws(()=>validateState(db),/sessão/)
  db=sample();db.REGISTROS[0].escopo='Mistas';assert.throws(()=>validateState(db),/Escopo/)
  db=sample();db.CONFIGURACOES[0].valor='2.0';assert.throws(()=>validateState(db),/incompatível/)
})
test('CSV escapa aspas, multilinhas e textos que planilhas interpretariam como fórmula',()=>{
  const db=upsertContent(empty(),{nome:'=SOMA(1,2)',observacoes:'uma "nota"\ncontinua'})
  const csv=exportCSV('CONTEUDOS',db)
  assert.match(csv,/"'=SOMA\(1,2\)"/);assert.match(csv,/"uma ""nota""\ncontinua"/)
})
test('modelo contém cabeçalhos congelados e somente as sete tabelas',()=>{
  const model=sheetTemplate(empty()); assert.equal(model.sheets.length,7)
  for(const s of model.sheets){
    assert.deepEqual(s.data[0].rowData[0].values.map(dataCell),SCHEMA[s.properties.title])
    assert.equal(s.properties.gridProperties.frozenRowCount,1);assert.ok(s.basicFilter)
  }
})
test('persistência verifica edição externa mesmo sem incremento de versão e conserva outra linha atualizada',async t=>{
  const {store,grids,writes,restore}=googleMock(sample());t.after(restore)
  await store.authorize();const base=await store.load()
  const next=upsertContent(base,{id:'u',nome:'Mecânica respiratória'})
  const idx=SCHEMA.CONTEUDOS.indexOf('nome')
  grids.CONTEUDOS[2][idx]='Alterado pelo ChatGPT'
  await assert.rejects(store.save(base,next),e=>e.code==='CONFLICT' && e.remote.CONTEUDOS[1].nome==='Alterado pelo ChatGPT')
  assert.equal(writes(),0)
  grids.CONTEUDOS[2][idx]=base.CONTEUDOS[1].nome;grids.CONTEUDOS[1][idx]='Área atualizada'
  const saved=await store.save(base,next)
  assert.equal(saved.CONTEUDOS[0].nome,'Área atualizada');assert.equal(saved.CONTEUDOS[1].nome,'Mecânica respiratória')
})
test('o fetch nativo mantém o receptor global ao consultar o Google',async t=>{
  const {store,restore}=googleMock(empty())
  const original=globalThis.fetch
  t.after(()=>{globalThis.fetch=original;restore()})
  globalThis.fetch=function(...args){
    assert.equal(this,globalThis)
    return store.fetchImpl(...args)
  }
  const browserStore=new GoogleStore({clientId:'test-client',spreadsheetId:'arquivo'})
  await browserStore.authorize()
  assert.deepEqual(await browserStore.load(),validateState(empty()))
})
test('um lote aplicado com resposta perdida é reconhecido sem duplicar sessão, registros e auditoria',async t=>{
  const {store,writes,flags,restore}=googleMock(empty());t.after(restore);await store.authorize()
  const base=await store.load(),next=sample()
  flags.dropReply=true
  const saved=await store.save(base,next)
  assert.deepEqual(saved,validateState(next));assert.deepEqual(await store.save(base,next),saved);assert.equal(writes(),1)
})
test('mudança depois da escrita, falha de rede, autorização expirada e arquivo público são informados',async t=>{
  const {store,flags,restore}=googleMock(empty());t.after(restore)
  await assert.rejects(store.load(),/expirada/);flags.scope='';await assert.rejects(store.authorize(),/concedeu/)
  flags.scope=SCOPE;flags.expires=1;await assert.rejects(store.authorize(),/expirou/)
  flags.expires=3600;await store.authorize()
  flags.public=true;await assert.rejects(store.load(),/Restrito/)
  flags.public=false;flags.failRead=true;await assert.rejects(store.load(),/Sem rede/)
  flags.failRead=false;const base=await store.load();flags.interfere=true
  await assert.rejects(store.save(base,upsertContent(base,{nome:'Unidade'})),/sem confirmação/)
  flags.deny=true;await assert.rejects(store.load(),/expirada/);assert.equal(store.authorized,false)
})
test('criação do modelo usa planilha nova, recupera base e impede envio de histórico de demonstração',async t=>{
  const {store,restore}=googleMock(empty());t.after(restore);await store.authorize()
  await assert.rejects(store.create(sample()),/modelo limpo/)
  assert.deepEqual(await store.create(empty()),validateState(empty()));assert.equal(store.spreadsheetId,'novo-arquivo')
  store.disconnect();assert.equal(store.authorized,false);assert.equal(store.spreadsheetId,'')
})
