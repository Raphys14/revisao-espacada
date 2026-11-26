// The event log is authoritative; cached spreadsheet columns are explanatory snapshots.
export const VERSION = '1.0'
export const LEVELS = [[1,3],[4,7],[8,14],[15,30],[31,60],[61,90],[91,120],[121,180]]
const recall = ['Não avaliada','Não consegui lembrar','Lembrei parcialmente','Lembrei com esforço','Lembrei facilmente']
const performance = ['Não avaliada','Insuficiente','Parcial','Satisfatória','Segura']
export const OPTIONS = {
  atividade: ['Estudo novo','Revisão','Questões','Caso clínico','Avaliação diagnóstica','Simulado','Prática médica','Revisão surpresa'],
  progresso: ['Completo','Parcial'], recordacao: recall, dificuldade: ['Não avaliada','Fácil','Moderada','Difícil'],
  compreensao: performance, aplicacao: performance, escopo: ['Direcionadas','Mistas'],
  finalidade: ['Expansão','Consolidação','Recuperação','Manutenção'],
  tipo_dificuldade: ['Desconhecimento','Esquecimento','Falta de compreensão','Dificuldade de aplicação','Confusão entre conceitos'],
  evidencias: ['Autoavaliação','Explicação sem consulta','Recordação ativa','Questões','Casos clínicos','Aplicação prática discutida','Combinação de métodos'],
  metodos: ['Aprendizagem de conteúdo novo','Leitura orientada','Aula','Explicação','Recordação ativa','Revisão espaçada','Questões','Flashcards','Casos clínicos','Comparação de conceitos','Explicação sem consulta','Revisão de erros','Avaliação diagnóstica','Simulado','Aprendizagem durante prática médica'],
  objetivo: ['Não avaliado','Não demonstrado','Parcialmente demonstrado','Demonstrado'], erro: ['Pendente','Em reforço','Resolvido'],
  excecao: ['','Reiniciar','Avançar dois níveis'], tipo: ['area','tema','capitulo','unidade'],
  profundidade: ['essencial','complementar','aprofundamento'], importancia: ['alta','moderada','baixa'],
  estado: ['ativo','pausado','arquivado']
}

const NONE = 'Não avaliada'
const empty = v => v == null || v === ''
const stamp = () => new Date().toISOString()
export const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
const requireValue = (test, msg) => { if (!test) throw new Error(msg) }
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase()
const count = (map,key,n=1) => {map[key] = (map[key] || 0) + n}
const mapCounts = () => Object.create(null)
const integer = (n, label, min, max) => {
  requireValue(!empty(n) && Number.isSafeInteger(Number(n)) && Number(n)>=min && Number(n)<=max, label+' inválido.')
  return Number(n)
}
const requireDate = d => {
  requireValue(typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d,'Informe uma data válida.')
  return d
}
const shift = (d,n) => new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
const days = (a,b) => (Date.parse(b)-Date.parse(a))/86400000
const known = x => !empty(x) && x!==NONE
const positive = x => performance.indexOf(x)>=3
const negative = x => performance.indexOf(x)===1 || performance.indexOf(x)===2
const goodRecall = x => recall.indexOf(x)>=3
const badRecall = x => recall.indexOf(x)===1 || recall.indexOf(x)===2
const chronological = (a,b) => a.data.localeCompare(b.data) || (a.criado_em||'').localeCompare(b.criado_em||'') || a.id.localeCompare(b.id)
const measured = r => known(r.recordacao) || known(r.compreensao) || known(r.aplicacao) || Number(r.questoes)>0
const representative = r => (r.evidencias || []).some(e => ['Explicação sem consulta','Recordação ativa','Casos clínicos','Aplicação prática discutida'].includes(e) || e==='Questões' && r.escopo!=='Mistas' && Number(r.questoes)>1)
const fullReview = r => r.progresso==='Completo' && (['Revisão','Revisão surpresa','Avaliação diagnóstica'].includes(r.atividade) || r.metodos?.includes('Revisão espaçada'))
const hasEvidence = r => r.progresso==='Completo' && goodRecall(r.recordacao) && representative(r)
const baseCycle = () => ({nivel:0,inicio_janela:'',fim_janela:'',ultimo_contato:'',ultima_revisao:'',evidencia_anterior:'',motivo:'Sem ciclo de revisão.'})

export function step(previous, entry, options={}) {
  const prior = previous || baseCycle()
  const r = entry
  requireDate(r.data)
  requireValue(!r.algoritmo || r.algoritmo===VERSION,'Versão do algoritmo desconhecida: '+r.algoritmo)
  if(r.escopo==='Mistas') return {...prior,motivo:'Questões mistas sem atribuição individual.'}
  const next = {...prior,ultimo_contato:r.data}
  if(fullReview(r)) next.ultima_revisao=r.data
  if(r.progresso!=='Completo') return {...next,motivo:'Contato parcial; janela integral preservada.'}
  let level = prior.nivel
  let reason=''
  if(!level) {
    level=1
    reason='Primeira oportunidade de avaliação.'
    if(r.atividade==='Avaliação diagnóstica' && hasEvidence(r) && r.justificativa?.trim() && Number(r.nivel_entrada)>1) {
      level=integer(r.nivel_entrada,'Nível diagnóstico',2,4); reason='Entrada diagnóstica: '+r.justificativa
    }
  } else if(!fullReview(r) || !known(r.recordacao)) {
    return {...next,motivo:'Contato registrado; nível e janela anteriores preservados.'}
  } else if(badRecall(r.recordacao)) {
    level-=r.recordacao===recall[1] ? 2 : 1
    reason='Reforço após dificuldade de recordação.'
    if(r.excecao==='Reiniciar' && r.recordacao===recall[1] && r.justificativa?.trim()) {level=1;reason='Retorno fundamentado ao nível inicial: '+r.justificativa}
  } else if(r.data<prior.inicio_janela) {
    return {...next,motivo:'Revisão precoce satisfatória; janela preservada.'}
  } else if(r.recordacao===recall[4]) {
    level+=1;reason='Recordação fácil após o intervalo mínimo.'
    if(r.excecao==='Avançar dois níveis' && r.data>prior.fim_janela && hasEvidence(r) && r.justificativa?.trim()) {
      level+=1;reason='Avanço excepcional fundamentado: '+r.justificativa
    }
  } else if(r.recordacao===recall[3]) {
    const consistent=prior.evidencia_anterior && prior.evidencia_anterior<r.data && hasEvidence(r)
    level+=consistent?1:0;reason=consistent?'Avanço sustentado por avaliações espaçadas.':'Recordação com esforço; nível mantido.'
  } else {throw new Error('Recordação inválida.')}
  level=Math.min(8,Math.max(1,level))
  const [start,end]=LEVELS[level-1]
  const limit=empty(options.limit)?180:integer(options.limit,'Limite de manutenção',1,180)
  return {...next,nivel:level,inicio_janela:shift(r.data,Math.min(start,limit)),fim_janela:shift(r.data,Math.min(end,limit)),evidencia_anterior:hasEvidence(r)?r.data:'',motivo:reason}
}

const save = (db,table,fields) => {
  const index = db[table].findIndex(x=>x.id===fields.id)
  const old=db[table][index]
  const now=stamp()
  const row={...old,...fields,id:old?.id || fields.id || crypto.randomUUID(),criado_em:old?.criado_em || now,alterado_em:now,versao:Number(old?.versao||0)+1}
  if(index<0) db[table].push(row); else db[table][index]=row
  return row
}
const log = (db,table,before,after,action) => save(db,'AUDITORIA',{tabela:table,alvo_id:after?.id || before?.id,acao:action,antes:before || {},depois:after || {}})
const checkOption = (value,options,label) => {if(!empty(value)) requireValue(options.includes(value),label+' inválido.')}
const unit = (db,id) => db.CONTEUDOS.find(c=>c.id===id)
const requireUnit = (db,id) => {const c=unit(db,id);requireValue(c?.tipo==='unidade','Escolha uma unidade de aprendizagem.');return c}
const trace = (byId,c) => {
  const seen=new Set(),path=[]
  while(c) {
    requireValue(!seen.has(c.id),'Ciclo encontrado na hierarquia.')
    seen.add(c.id);path.push(c);c=byId.get(c.pai_id)
  }
  return path
}
export function upsertContent(db,input) {
  const result=structuredClone(db), before=unit(result,input.id), old={...before,...input}
  const c={estado:'ativo',tipo:'unidade',pai_id:'',etiquetas:[],prerequisitos:[],previo:false,favorito:false,...old,nome:String(old.nome||'').trim()}
  requireValue(c.nome,'Informe o nome do assunto.')
  checkOption(c.tipo,OPTIONS.tipo,'Tipo');checkOption(c.estado,OPTIONS.estado,'Estado')
  checkOption(c.clinica,OPTIONS.importancia,'Importância clínica');checkOption(c.prova,OPTIONS.importancia,'Importância para a prova');checkOption(c.profundidade,OPTIONS.profundidade,'Profundidade')
  requireValue(!result.CONTEUDOS.some(x=>x.id!==c.id && (x.pai_id||'')===(c.pai_id||'') && norm(x.nome)===norm(c.nome)),'Já existe um assunto com este nome na mesma localização.')
  const parent = c.pai_id && unit(result,c.pai_id)
  requireValue(!c.pai_id || parent && parent.tipo!=='unidade','Escolha uma área, tema ou capítulo existente como nível superior.')
  if(c.id && parent) requireValue(!trace(new Map(result.CONTEUDOS.map(x=>[x.id,x])),parent).some(x=>x.id===c.id),'O assunto não pode se tornar seu próprio descendente.')
  if(c.tipo==='unidade') requireValue(!result.CONTEUDOS.some(x=>x.pai_id===c.id && c.id),'Um agrupador com filhos não pode se tornar unidade.')
  if(before?.tipo==='unidade' && c.tipo!=='unidade') requireValue(!result.REGISTROS.some(x=>x.conteudo_id===c.id),'Use a divisão de unidade para preservar a trajetória.')
  if(!empty(c.limite_dias)) c.limite_dias=integer(c.limite_dias,'Limite de manutenção',1,180)
  if(c.prioridade_manual) {checkOption(c.prioridade_manual,['P1','P2','P3','P4','P5'],'Prioridade');requireValue(c.motivo_prioridade?.trim(),'Justifique o ajuste de prioridade.')}
  requireValue(Array.isArray(c.etiquetas) && Array.isArray(c.prerequisitos),'Etiquetas e pré-requisitos devem ser listas.')
  c.etiquetas=[...new Set(c.etiquetas.map(x=>String(x).trim()).filter(Boolean))]
  for(const p of c.prerequisitos) requireValue(p!==c.id && unit(result,p),'Pré-requisito desconhecido ou autorreferente.')
  const row=save(result,'CONTEUDOS',c);log(result,'CONTEUDOS',before,row,before?'Editar assunto':'Cadastrar assunto')
  return result
}

export function splitUnit(db,id,names) {
  const source=requireUnit(db,id)
  requireValue(Array.isArray(names) && names.length>=2,'Informe pelo menos duas unidades resultantes.')
  requireValue(names.every(n=>typeof n==='string' && n.trim()) && new Set(names.map(norm)).size===names.length,'Use nomes distintos para cada unidade.')
  let result=structuredClone(db)
  const group=save(result,'CONTEUDOS',{...source,tipo:'capitulo'})
  log(result,'CONTEUDOS',source,group,'Dividir unidade preservando o histórico no capítulo original')
  for(const nome of names) result=upsertContent(result,{nome,pai_id:id,tipo:'unidade',origem_id:id,etiquetas:source.etiquetas || []})
  return result
}

export function upsertObjective(db,input) {
  const result=structuredClone(db),before=result.OBJETIVOS.find(r=>r.id===input.id)
  const o={situacao:'Não avaliado',...before,...input}
  requireUnit(result,o.conteudo_id);requireValue(o.descricao?.trim(),'Descreva o objetivo essencial.');checkOption(o.situacao,OPTIONS.objetivo,'Situação do objetivo')
  const row=save(result,'OBJETIVOS',o);log(result,'OBJETIVOS',before,row,'Atualizar objetivo')
  return result
}

export function upsertError(db,input) {
  const result=structuredClone(db),before=result.ERROS.find(r=>r.id===input.id)
  const e={data:today(),recorrencias:1,situacao:'Pendente',...before,...input}
  requireUnit(result,e.conteudo_id)
  requireValue(e.descricao?.trim(),'Descreva o erro importante.');checkOption(e.situacao,OPTIONS.erro,'Situação do erro')
  requireDate(e.data); e.ultima_ocorrencia ||= e.data; requireDate(e.ultima_ocorrencia)
  requireValue(e.ultima_ocorrencia>=e.data,'Última ocorrência anterior à primeira.')
  e.recorrencias=integer(e.recorrencias,'Número de ocorrências',1,1000000)
  requireValue(e.situacao!=='Resolvido' || e.evidencia?.trim(),'Descreva a evidência que permite resolver o erro.')
  const row=save(result,'ERROS',e);log(result,'ERROS',before,row,'Atualizar erro')
  return result
}

function normalizeRecord(db, data) {
  const r={atividade:'Estudo novo',progresso:'Completo',escopo:'Direcionadas',recordacao:NONE,dificuldade:NONE,compreensao:NONE,aplicacao:NONE,metodos:[],evidencias:[],objetivos_ids:[],origem:'Aplicativo',algoritmo:VERSION,...data}
  for(const key of ['atividade','progresso','escopo','recordacao','dificuldade','compreensao','aplicacao','finalidade','tipo_dificuldade','excecao']) checkOption(r[key],OPTIONS[key],key)
  for(const key of ['metodos','evidencias','objetivos_ids']) requireValue(Array.isArray(r[key]),'Lista inválida em '+key+'.')
  for(const key of ['metodos','evidencias']) for(const item of r[key]) checkOption(item,OPTIONS[key],key)
  requireDate(r.data);requireValue(r.atividade && (r.progresso || r.escopo==='Mistas'),'Informe atividade e progresso.')
  if(r.escopo==='Mistas') {
    requireValue(['Questões','Simulado','Avaliação diagnóstica'].includes(r.atividade),'Questões mistas exigem questões, simulado ou diagnóstico.')
    requireValue(!r.conteudo_id && !r.objetivos_ids.length,'O bloco de questões mistas deve ficar sem atribuição individual.')
  } else requireUnit(db,r.conteudo_id)
  if (!empty(r.questoes)) r.questoes=integer(r.questoes,'Total de questões',0,1000000)
  if (!empty(r.acertos)) {
    requireValue(!empty(r.questoes),'Informe o total de questões para lançar acertos.')
    r.acertos=integer(r.acertos,'Número de acertos',0,r.questoes)
  }
  if(r.excecao || !empty(r.nivel_entrada)) {
    requireValue(r.justificativa?.trim(),'Informe a justificativa para o ajuste do ciclo.')
    if(!empty(r.nivel_entrada)) {
      r.nivel_entrada=integer(r.nivel_entrada,'Nível diagnóstico',1,4)
      requireValue(r.atividade==='Avaliação diagnóstica' && hasEvidence(r),'Entrada diagnóstica exige avaliação completa, recordação favorável e evidência representativa.')
    }
  }
  for (const id of r.objetivos_ids) requireValue(db.OBJETIVOS.some(o=>o.id===id && o.conteudo_id===r.conteudo_id),'Objetivo pertence a outro assunto.')
  return r
}

// A snapshot uses the limit at write time, rather than the unit's current preference.
function rebuild(db,contentId,reason) {
  if(!contentId) return
  let cycle=baseCycle()
  for(const r of db.REGISTROS.filter(r=>r.conteudo_id===contentId && r.escopo!=='Mistas').sort(chronological)) {
    const next=step(cycle,r,{limit:r.limite_aplicado})
    const snapshot={nivel_anterior:cycle.nivel||'',nivel_resultante:next.nivel||'',inicio_anterior:cycle.inicio_janela,fim_anterior:cycle.fim_janela,inicio_janela:next.inicio_janela,fim_janela:next.fim_janela,motivo_janela:next.motivo}
    if(Object.keys(snapshot).some(k=>snapshot[k]!==r[k])) {
      const hadSnapshot=!empty(r.nivel_resultante)
      if(hadSnapshot) {
        const after=save(db,'REGISTROS',{...r,...snapshot});log(db,'REGISTROS',r,after,reason)
      } else Object.assign(r,snapshot)
    }
    cycle=next
  }
}

export function recordStudy(db,draft) {
  requireDate(draft.data)
  requireValue(Array.isArray(draft.registros) && draft.registros.length,'Adicione pelo menos uma atividade.')
  const result=structuredClone(db)
  const sameDay=result.SESSOES.filter(s=>s.data===draft.data)
  requireValue(sameDay.length<=1,'Há sessões duplicadas para a data. Reconcilie antes de registrar.')
  const before=sameDay[0],mode=draft.modo_tempo||'manter'
  checkOption(mode,['manter','corrigir','incrementar'],'Tratamento da duração')
  let minutes=before?.minutos ?? ''
  if(!empty(draft.minutos)) {
    const n=integer(draft.minutos,'Total diário em minutos',0,1440)
    if(!before || mode==='corrigir' || empty(minutes)) minutes=n
    else if(mode==='incrementar') minutes=integer(Number(minutes)+n,'Total diário em minutos',0,1440)
  }
  const ids=draft.registros.map(r=>r.id).filter(Boolean)
  requireValue(new Set(ids).size===ids.length && ids.every(id=>!result.REGISTROS.some(r=>r.id===id)),'Registro já existente. Atualize o histórico antes de tentar novamente.')
  let session=before
  if(!session || minutes!==session.minutos) {
    session=save(result,'SESSOES',{...before,data:draft.data,minutos:minutes})
    if(before) log(result,'SESSOES',before,session,'Alterar tempo total do dia')
  }
  const changed=new Set()
  for (const input of draft.registros) {
    const r=normalizeRecord(result,{...input,data:draft.data,sessao_id:session.id})
    if(r.conteudo_id) {
      if(!r.finalidade) r.finalidade=deriveUnit(result,r.conteudo_id,r.data).finalidade
      r.limite_aplicado=unit(result,r.conteudo_id)?.limite_dias || ''
    }
    save(result,'REGISTROS',r);changed.add(r.conteudo_id)
  }
  for(const id of changed) rebuild(result,id,'Reconciliar estado após registro cronologicamente anterior')
  return result
}

export function correctRecord(db,id,patch,reason) {
  const result=structuredClone(db),before=result.REGISTROS.find(r=>r.id===id)
  requireValue(before && reason?.trim(),'Selecione o registro e justifique a correção.')
  requireValue(!patch.id || patch.id===id,'Identificador imutável.')
  const updated=normalizeRecord(result,{...before,...patch,id})
  if(updated.data!==before.data) {
    requireValue(result.SESSOES.filter(s=>s.data===updated.data).length<=1,'Há sessões duplicadas para a data corrigida.')
    let session=result.SESSOES.find(s=>s.data===updated.data)
    if(!session) session=save(result,'SESSOES',{data:updated.data,minutos:''})
    updated.sessao_id=session.id
  } else updated.sessao_id=before.sessao_id
  if(updated.conteudo_id!==before.conteudo_id) updated.limite_aplicado=unit(result,updated.conteudo_id)?.limite_dias || ''
  if(updated.escopo==='Mistas') for(const k of ['nivel_anterior','nivel_resultante','inicio_anterior','fim_anterior','inicio_janela','fim_janela','motivo_janela','limite_aplicado']) updated[k]=''
  const row=save(result,'REGISTROS',updated);log(result,'REGISTROS',before,row,'Correção: '+reason.trim())
  for(const key of new Set([row.conteudo_id,before.conteudo_id])) rebuild(result,key,'Reconciliação após correção: '+reason.trim())
  return result
}

function index(db,asOf) {
  const byId=new Map(db.CONTEUDOS.map(c=>[c.id,c])), records=new Map(), objectives=new Map(), errors=new Map(), areaLast=new Map()
  const push=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value)}
  for(const o of db.OBJETIVOS) push(objectives,o.conteudo_id,o)
  for(const e of db.ERROS) if(!e.data || e.data<=asOf) push(errors,e.conteudo_id,e)
  const paths=new Map()
  for(const c of db.CONTEUDOS) paths.set(c.id,trace(byId,c))
  for(const r of [...db.REGISTROS].sort(chronological)) {
    if(r.data>asOf || r.escopo==='Mistas' || !r.conteudo_id) continue
    push(records,r.conteudo_id,r)
    const root=paths.get(r.conteudo_id)?.at(-1)?.id
    if(root) areaLast.set(root,r.data)
  }
  return {byId,paths,records,objectives,errors,areaLast,asOf}
}

function summarize(idx,id) {
  const u=idx.byId.get(id);requireValue(u,'Conhecimento não encontrado.')
  const path=idx.paths.get(id), root=path.at(-1)
  const history=idx.records.get(id) || [], goals=idx.objectives.get(id) || [], errors=idx.errors.get(id) || []
  const poorGoals=goals.some(o=>['Não demonstrado','Parcialmente demonstrado'].includes(o.situacao))
  const openErrors=errors.filter(e=>e.situacao!=='Resolvido')
  const active=path.every(c=>!c.estado || c.estado==='ativo')
  const current={recordacao:NONE,compreensao:NONE,aplicacao:NONE,dificuldade:NONE,tipo_dificuldade:''}
  let cycle=baseCycle(),qualifying=[],confidence=u.previo?'Inicial':NONE, assessed=false, gap=false, status=u.previo?'Conhecimento prévio ainda não avaliado':'Não estudada'
  for(const r of history) {
    const previous=cycle;cycle=step(cycle,r,{limit:r.limite_aplicado})
    for(const k of Object.keys(current)) if(known(r[k])) current[k]=r[k]
    assessed ||= measured(r)
    const poor=badRecall(r.recordacao)||negative(r.aplicacao)||negative(r.compreensao)
    const positiveEvidence=hasEvidence(r)
    if(poor) {qualifying=[];confidence=representative(r)?'Moderada':'Inicial';gap=true}
    else if(positiveEvidence && !badRecall(current.recordacao) && !negative(current.compreensao) && !negative(current.aplicacao)) gap=false
    if(!poor && representative(r) && measured(r) && confidence!=='Consistente') confidence=positive(r.aplicacao) ? 'Elevada' : confidence==='Elevada'?'Elevada':'Moderada'
    else if(confidence===NONE && r.evidencias?.includes('Autoavaliação')) confidence='Inicial'
    if(positiveEvidence && previous.inicio_janela && r.data>=previous.inicio_janela && positive(current.compreensao) && positive(current.aplicacao)) {
      if(qualifying.at(-1)!==r.data) qualifying.push(r.data)
    }
    if(qualifying.length>=2 && days(qualifying[0],qualifying.at(-1))>=30) confidence='Consistente'
    status=gap?'Necessita recuperação':!assessed?(r.progresso==='Parcial' && !cycle.nivel?'Em aprendizagem':'Estudada, ainda não avaliada'):'Em consolidação'
  }
  if(qualifying.length && !gap && !openErrors.length && goals.every(o=>o.situacao==='Demonstrado'))
    status=confidence==='Consistente'?'Consolidada':'Domínio suficiente'
  if(poorGoals) status='Necessita recuperação'
  const mastered=['Domínio suficiente','Consolidada'].includes(status)
  const important=u.profundidade==='essencial' || u.clinica==='alta' || u.prova==='alta'
  const neglected=important && idx.areaLast.has(root.id) && days(idx.areaLast.get(root.id),idx.asOf)>90
  let window=!cycle.inicio_janela?'Aguardando primeira avaliação':idx.asOf>cycle.fim_janela?'Janela ultrapassada':idx.asOf>=cycle.inicio_janela?'Janela ideal em andamento':days(idx.asOf,cycle.inicio_janela)<=3?'Próxima da janela':'Revisão ainda não necessária'
  if(!active) window='Pausado'
  let priority='P3',reason='Consolidação dos conhecimentos cadastrados.'
  if(openErrors.length || important && status==='Necessita recuperação') {priority='P1';reason=openErrors.length?'Erro importante em aberto.':'Lacuna em conhecimento essencial ou de alta importância.'}
  else if(status==='Necessita recuperação') {priority='P2';reason='Última avaliação indica necessidade de recuperação.'}
  else if(u.profundidade==='aprofundamento' && !important) {priority='P5';reason='Aprofundamento opcional.'}
  else if(!assessed && important) {priority='P2';reason=history.length?'Conteúdo relevante aguarda avaliação.':'Conteúdo relevante sem avaliação registrada.'}
  else if(neglected && !mastered) {priority='P2';reason='Área com conteúdo importante e sem contato há mais de 90 dias.'}
  else if(mastered) {priority='P4';reason='Manutenção de conhecimento com domínio demonstrado.'}
  else if(window==='Janela ideal em andamento' || window==='Janela ultrapassada') reason='Oportunidade de avaliar a retenção após intervalo.'
  else if(status==='Em aprendizagem') reason='Continuidade de um assunto parcialmente estudado.'
  else if(!history.length) reason='Unidade cadastrada para aprendizagem futura.'
  if(u.prioridade_manual && u.motivo_prioridade) {priority=u.prioridade_manual;reason=u.motivo_prioridade}
  const purpose=openErrors.length || status==='Necessita recuperação'?'Recuperação':mastered?'Manutenção':!history.length || status==='Em aprendizagem'?'Expansão':'Consolidação'
  const method=({'Desconhecimento':'Aprendizagem de conteúdo novo','Esquecimento':'Recordação ativa','Falta de compreensão':'Explicação','Dificuldade de aplicação':'Casos clínicos','Confusão entre conceitos':'Comparação de conceitos'})[current.tipo_dificuldade] ||
    (openErrors.length?'Revisão de erros':!history.length?(u.previo?'Avaliação diagnóstica':'Leitura orientada'):current.aplicacao==='Insuficiente'?'Casos clínicos':'Recordação ativa')
  return {...u,...cycle,...current,ativo:active,area:root.nome,area_id:root.id,caminho:path.map(x=>x.nome).reverse(),situacao:status,confiabilidade:confidence,avaliada:assessed,prioridade:priority,justificativa:reason,finalidade:purpose,metodologia:method,estado_janela:window,primeiro_estudo:history[0]?.data||'',registros:history,objetivos:goals,erros:errors}
}

export function deriveUnit(db,id,asOf=today()) {return summarize(index(db,asOf),id)}
export function priorities(db,asOf=today(),mode='estratégico') {
  const idx=index(db,asOf)
  let rows=db.CONTEUDOS.filter(u=>u.tipo==='unidade').map(u=>summarize(idx,u.id)).filter(u=>u.ativo)
  const m=norm(mode)
  if(m==='expansao') rows=rows.filter(u=>u.finalidade==='Expansão')
  if(m==='revisao') rows=rows.filter(u=>u.nivel || u.finalidade==='Recuperação')
  if(m==='questoes') rows=rows.map(u=>({...u,metodologia:'Questões'}))
  if(m==='surpresa') {
    const last=u=>u.registros.filter(r=>r.atividade==='Revisão surpresa').at(-1)?.data || ''
    return rows.filter(u=>u.finalidade==='Manutenção').sort((a,b)=>last(a).localeCompare(last(b)) || a.ultimo_contato.localeCompare(b.ultimo_contato))
  }
  return rows.sort((a,b)=>a.prioridade.localeCompare(b.prioridade) || (a.inicio_janela || '9999').localeCompare(b.inicio_janela || '9999') || a.nome.localeCompare(b.nome,'pt-BR'))
}

export function stats(db,{from='',to='',area='',type=''}={}) {
  const end=to||today(),idx=index(db,end)
  const inside=d=>(!from || d>=from) && d<=end
  const records=db.REGISTROS.filter(r=>inside(r.data) && (!area || idx.paths.get(r.conteudo_id)?.at(-1)?.id===area) && (!type || r.atividade===type))
  const touched=new Set(records.map(r=>r.conteudo_id).filter(Boolean))
  const units=db.CONTEUDOS.filter(u=>u.tipo==='unidade' && (!area || idx.paths.get(u.id)?.at(-1)?.id===area) && (!type || touched.has(u.id))).map(u=>summarize(idx,u.id))
  const essential=units.filter(u=>u.profundidade==='essencial')
  const summary={minutos:0,dias:0,unidades:units.length,estudadas:units.filter(u=>u.registros.length).length,
    avaliadas:units.filter(u=>u.avaliada).length,dominadas:units.filter(u=>u.situacao==='Domínio suficiente').length,
    consolidadas:units.filter(u=>u.situacao==='Consolidada').length,questoes:0,acertos:0,questoes_com_resultado:0,taxa:null,
    erros_abertos:db.ERROS.filter(e=>e.situacao!=='Resolvido' && (!e.data || e.data<=end) && (!area || idx.paths.get(e.conteudo_id)?.at(-1)?.id===area)).length,
    oportunas:units.filter(u=>u.ativo && u.inicio_janela && u.inicio_janela<=end).length,lacunas:units.filter(u=>u.ativo && u.prioridade==='P1').length,
    por_area:mapCounts(),por_mes:mapCounts(),por_metodo:mapCounts(),por_finalidade:mapCounts(),por_dia:mapCounts(),por_recordacao:mapCounts(),por_situacao:mapCounts(),
    cobertura:{essenciais:essential.length,estudadas:essential.filter(u=>u.registros.length).length},registros:records.length}
  const month = d => summary.por_mes[d.slice(0,7)] ||= {minutos:0,questoes:0,acertos:0,registros:0}
  const dates=new Set(records.map(r=>r.data))
  for(const s of db.SESSOES) if(inside(s.data)) {
    const n=Number(s.minutos)||0
    summary.minutos+=n;month(s.data).minutos+=n
    if(!area && !type && n>0) dates.add(s.data)
  }
  summary.dias=dates.size
  for(const r of records) {
    const n=Number(r.questoes)||0,a=Number(r.acertos)||0,m=month(r.data)
    summary.questoes+=n;summary.acertos+=a;m.questoes+=n;m.acertos+=a;m.registros++
    if(!empty(r.acertos)) summary.questoes_com_resultado+=n
    count(summary.por_dia,r.data)
    count(summary.por_area,idx.paths.get(r.conteudo_id)?.at(-1)?.nome || 'Sem área individual')
    count(summary.por_finalidade,r.finalidade || 'Não informada')
    for(const method of new Set(r.metodos || [])) count(summary.por_metodo,method)
    if(known(r.recordacao) && r.escopo!=='Mistas') count(summary.por_recordacao,r.recordacao)
  }
  if(summary.questoes_com_resultado>0) summary.taxa=100*summary.acertos/summary.questoes_com_resultado
  for(const u of units) count(summary.por_situacao,u.situacao)
  return summary
}

export function auditMonth(db,month) {
  const from=requireDate(month+'-01')
  const boundary=new Date(from);boundary.setUTCMonth(boundary.getUTCMonth()+1)
  const to=shift(boundary.toISOString().slice(0,10),-1),cutoff=to<today()?to:today()
  const s=stats(db,{from,to:cutoff}),idx=index(db,cutoff),previous=index(db,shift(from,-1))
  const rows=db.REGISTROS.filter(r=>r.data>=from && r.data<=cutoff)
  const units=db.CONTEUDOS.filter(c=>c.tipo==='unidade').map(u=>summarize(idx,u.id))
  const names=list=>list.map(u=>u.nome).join(', ') || 'Nenhuma registrada'
  const describe=map=>Object.entries(map).map(([k,v])=>k+' ('+v+')').join(', ') || 'Sem registros'
  const mastered=u=>u.situacao==='Domínio suficiente' || u.situacao==='Consolidada'
  const newMastery=units.filter(u=>mastered(u) && !mastered(summarize(previous,u.id)))
  const unvisited=Array.from(new Set(units.filter(u=>u.ativo && u.profundidade==='essencial').map(u=>u.area))).filter(a=>!s.por_area[a])
  const first=units.filter(u=>u.primeiro_estudo>=from && u.primeiro_estudo<=cutoff)
  const topArea=Object.entries(s.por_area).filter(([name])=>name!=='Sem área individual').sort((a,b)=>b[1]-a[1])[0]
  const repeats=db.ERROS.filter(e=>Number(e.recorrencias)>1 && e.ultima_ocorrencia>=from && e.ultima_ocorrencia<=cutoff)
  const facts=[
    s.minutos+' minutos de estudo informados em um mês com '+s.dias+' dias de atividade.',
    rows.length+' atividades, '+rows.filter(fullReview).length+' revisões ou diagnósticos completos. Primeiros contatos: '+names(first)+'.',
    s.questoes+' questões realizadas. Acertos: '+s.acertos+' em '+s.questoes_com_resultado+' questões com resultado conhecido'+(s.taxa==null?'.':' ('+s.taxa.toFixed(1).replace('.',',')+'%).'),
    'Recordação no período: '+describe(s.por_recordacao)+'.',
    'Distribuição por área (atividades): '+describe(s.por_area)+'.',
    'Erros recorrentes com ocorrência no mês: '+(repeats.map(e=>e.descricao).join(', ')||'Nenhum registrado')+'.',
    'Cobertura do mapa essencial cadastrado: '+s.cobertura.estudadas+' de '+s.cobertura.essenciais+' unidades com contato até o fim do recorte.'
  ]
  const inferences=[
    'Passagem sugerida a domínio suficiente ou consolidado: '+names(newMastery)+'. A reconstrução considera o histórico registrado e os objetivos e erros atualmente cadastrados.',
    'Áreas com unidades essenciais ativas e sem atividade registrada no mês: '+(unvisited.join(', ')||'Nenhuma identificada')+'.',
    topArea?'Maior volume de atividades em '+topArea[0]+' ('+topArea[1]+'). Avalie essa distribuição em relação às prioridades.':'Ainda não há distribuição por área para interpretar.'
  ]
  const recommendations=priorities(db,cutoff).slice(0,5).map(u=>u.prioridade+' · '+u.nome+' — '+u.justificativa+' Sugestão: '+u.metodologia+'.')
  const texto=['AUDITORIA DE APRENDIZAGEM · '+month,'Fatos observados',...facts,'Interpretação pedagógica',...inferences,'Prioridades sugeridas',...(recommendations.length?recommendations:['Sem unidades ativas para recomendar.'])].join('\n')
  return {fatos:facts,inferencias:inferences,prioridades:recommendations,texto}
}
