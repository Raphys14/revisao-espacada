import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { BookOpen, ChevronRight, FolderTree, Layers3, List, Plus, Search, Star, X } from 'lucide-react'
import { OPTIONS, deriveUnit, splitUnit, upsertContent, upsertObjective } from './domain.js'
import './forms.css'

export type PageProps = {
  db: any
  demo: boolean
  save: (next: any) => Promise<void>
  navigate: (page: string, id?: string) => void
  selectedId?: string
}
export const localDate = () => {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-')
}
export const displayDate = (date?: string) => date ? date.slice(0,10).split('-').reverse().join('/') : '—'
export const opt = (key: string): string[] => (OPTIONS as Record<string,string[]>)[key] || []
export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim()
export const readError = (e: unknown) => e instanceof Error ? e.message : 'Não foi possível concluir. Confira os campos e tente novamente.'
export function Field({label,children,hint}:{label:string,children:ReactNode,hint?:string}) {
  return <label className="sf-field"><span>{label}</span>{children}{hint && <small className="sf-hint">{hint}</small>}</label>
}
export function Select({label,value,options,change,empty,required}:{label:string,value:string,options:string[],change:(v:string)=>void,empty?:string,required?:boolean}) {
  return <Field label={label}><select required={required} value={value || ''} onChange={e=>change(e.target.value)}>
    {empty && <option value="">{empty}</option>}{options.filter(Boolean).map(o=><option key={o} value={o}>{o}</option>)}
  </select></Field>
}
export function Modal({title,close,children,busy=false}:{title:string,close:()=>void,children:ReactNode,busy?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null), titleId=useId()
  useEffect(()=>{const el=dialog.current; el?.showModal();return ()=>el?.close()},[])
  return <dialog ref={dialog} aria-labelledby={titleId} className="sf-dialog" onCancel={e=>{e.preventDefault();if(!busy)close()}}><div className="sf-head"><h2 id={titleId}>{title}</h2><button type="button" className="sf-btn subtle" aria-label="Fechar" disabled={busy} onClick={close}><X size={18}/></button></div>{children}</dialog>
}
export function DataList({items}:{items:[string,ReactNode][]}) { return <dl className="sf-data">{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>)}</dl> }
export function locationOf(content:any, byId:Map<string,any>) {
  const path:string[]=[], seen=new Set<string>([content.id]); let p=byId.get(content.pai_id)
  while(p && !seen.has(p.id)){path.unshift(p.nome);seen.add(p.id);p=byId.get(p.pai_id)}
  return path.join(' › ') || 'Mapa geral'
}
const kind:Record<string,string>={area:'Área',tema:'Tema',capitulo:'Capítulo',unidade:'Unidade'}
const admin:Record<string,string>={ativo:'Ativo',pausado:'Pausado',arquivado:'Arquivado'}
const depth:Record<string,string>={essencial:'Essencial',complementar:'Complementar',aprofundamento:'Aprofundamento'}
const importance:Record<string,string>={alta:'Alta',moderada:'Moderada',baixa:'Baixa'}
function Choices({label,value,choices,change,empty}:{label:string,value:string,choices:Record<string,string>,change:(v:string)=>void,empty?:string}) {
  return <Field label={label}><select value={value || ''} onChange={e=>change(e.target.value)}>{empty && <option value="">{empty}</option>}{Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></Field>
}
const sorted=(items:any[])=>[...items].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
const idMap=(db:any)=>new Map<string,any>(db.CONTEUDOS.map((c:any)=>[c.id,c]))
type Editing={mode:'content'|'bulk'|'split'|'objective',data:any,base:any}

export default function Knowledge({db,save,navigate,selectedId}:PageProps) {
  const [view,setView]=useState('mapa'),[query,setQuery]=useState(''),[state,setState]=useState('ativo'),[order,setOrder]=useState('nome')
  const [edit,setEdit]=useState<Editing|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('')
  const byId=useMemo(()=>idMap(db),[db]), selected=selectedId && selectedId!=='new' ? byId.get(selectedId):null
  const begin=(mode:Editing['mode'], data:any={})=>{setError('');setNotice('');setEdit({mode,data:{...data},base:db})}
  useEffect(()=>{if(selectedId==='new')begin('content',{tipo:'unidade',pai_id:''});else {setEdit(null);setNotice('');setError('')}},[selectedId])
  const change=(key:string,value:any)=>setEdit(prev=>prev&&({...prev,data:{...prev.data,[key]:value}}))
  const close=()=>{setEdit(null);setError('');if(selectedId==='new')navigate('conhecimentos')}
  async function commit(e:FormEvent) {
    e.preventDefault();if(!edit || busy)return
    const {data:d,mode,base}=edit; setError('')
    try {
      if(JSON.stringify(base)!==JSON.stringify(db))throw Error('Os dados foram atualizados durante a edição. Feche e reabra o formulário para revisar a versão atual.')
      let next=base
      if(mode==='objective')next=upsertObjective(base,{...d,descricao:d.descricao.trim()})
      else if(mode==='split')next=splitUnit(base,d.id,(d.nomes||'').split('\n').map((s:string)=>s.trim()).filter(Boolean))
      else {
        const {nomes,tagText,...rest}=d
        const names=mode==='bulk'?(nomes||'').split('\n').map((s:string)=>s.trim()).filter(Boolean):[d.nome?.trim()]
        if(!names.length || names.some((s:string)=>!s))throw Error('Informe pelo menos um nome.')
        for(const nome of names)next=upsertContent(next,{...rest,nome,pai_id:rest.pai_id||'',tipo:rest.tipo||'unidade',etiquetas:(tagText ?? d.etiquetas?.join(',') ?? '').split(',').map((t:string)=>t.trim()).filter(Boolean)})
      }
      setBusy(true);await save(next);close();setNotice('Alterações confirmadas.')
    } catch(e){setError(readError(e))} finally {setBusy(false)}
  }
  const states=useMemo(()=>new Map<string,any>(db.CONTEUDOS.filter((c:any)=>c.tipo==='unidade').map((c:any)=>[c.id,deriveUnit(db,c.id,localDate())])),[db])
  const summary=(c:any)=>states.get(c.id)
  const children=useMemo(()=>{const map=new Map<string,any[]>();for(const c of sorted(db.CONTEUDOS)){const p=c.pai_id||'';if(!map.has(p))map.set(p,[]);map.get(p)!.push(c)}return map},[db])
  const normalized=normalize(query)
  const filtered=db.CONTEUDOS.filter((c:any)=>{
    if(state && c.estado!==state)return false
    if(view==='fila' && (c.tipo!=='unidade' || summary(c)?.registros?.length))return false
    if(view==='favoritos' && !c.favorito)return false
    return !normalized || normalize([c.nome,...(c.etiquetas||[]),locationOf(c,byId)].join(' ')).includes(normalized)
  }).sort((a:any,b:any)=>order==='recente'?String(b.criado_em||'').localeCompare(String(a.criado_em||'')):order==='prioridade'?String(summary(a)?.prioridade||'Z').localeCompare(String(summary(b)?.prioridade||'Z'))||a.nome.localeCompare(b.nome):a.nome.localeCompare(b.nome,'pt-BR'))
  const open=(c:any)=>navigate('conhecimentos',c.id)
  function row(c:any){
    const d=summary(c)
    return <button type="button" className="sf-item" onClick={()=>open(c)}><span><strong>{c.favorito && <Star size={14} aria-label="Favorito"/>} {c.nome}</strong><small>{locationOf(c,byId)}{c.etiquetas?.length?' · '+c.etiquetas.join(', '):''}</small></span><span className="sf-inline">{d?.prioridade && <span className="sf-tag">{d.prioridade}</span>}<span className="sf-tag">{c.estado==='ativo'?kind[c.tipo]:admin[c.estado]}</span><ChevronRight size={16}/></span></button>
  }
  function tree(parent:string,trail:string[]=[]):ReactNode {
    const items=(children.get(parent)||[]).filter((c:any)=>!trail.includes(c.id) && c.estado==='ativo')
    return items.length?<ul className="sf-tree">{items.map(c=><li key={c.id}>{c.tipo!=='unidade'?<details><summary><FolderTree size={15}/> {c.nome} <span className="sf-meta">{(children.get(c.id)||[]).filter(x=>x.estado==='ativo').length}</span></summary><button className="sf-btn subtle" onClick={()=>open(c)}>Ver {kind[c.tipo]?.toLowerCase()}</button>{tree(c.id,[...trail,c.id])}</details>:row(c)}</li>)}</ul>:null
  }
  function editor(){
    if(!edit)return null
    const {mode,data:d}=edit, content=mode==='content'||mode==='bulk'
    const parentOptions=sorted(db.CONTEUDOS.filter((c:any)=>c.tipo!=='unidade' && c.id!==d.id))
    return <Modal busy={busy} title={mode==='objective'?(d.id?'Editar objetivo':'Adicionar objetivo'):mode==='split'?'Subdividir unidade':mode==='bulk'?'Cadastro em massa':d.id?'Editar conhecimento':'Adicionar assunto'} close={close}>
      <form className="sf-stack" onSubmit={commit}>{error && <div role="alert" className="sf-error">{error}</div>}
      {mode==='objective'?<><Field label="Objetivo essencial"><textarea required value={d.descricao||''} onChange={e=>change('descricao',e.target.value)}/></Field><Select label="Avaliação do objetivo" value={d.situacao||'Não avaliado'} options={opt('objetivo')} change={v=>change('situacao',v)}/></>:<>
      {mode==='split' && <p className="sf-hint">O histórico continua vinculado a {d.nome}. As novas unidades começam sem avaliações.</p>}
      {mode==='content'?<Field label="Nome do assunto"><input autoFocus required maxLength={300} value={d.nome||''} onChange={e=>change('nome',e.target.value)}/></Field>:<Field label={mode==='bulk'?'Assuntos, um por linha':'Novas unidades, uma por linha'}><textarea autoFocus required rows={4} value={d.nomes||''} onChange={e=>change('nomes',e.target.value)}/></Field>}
      {content && <><div className="sf-grid"><Choices label="Tipo" choices={kind} value={d.tipo||'unidade'} change={v=>change('tipo',v)}/><Field label="Localização"><select value={d.pai_id||''} onChange={e=>change('pai_id',e.target.value)}><option value="">Raiz do mapa</option>{parentOptions.map(c=><option key={c.id} value={c.id}>{locationOf(c,byId)} › {c.nome}</option>)}</select></Field></div>
      <details className="sf-details"><summary>Classificação e preferências</summary><div className="sf-stack">
      <Field label="Etiquetas" hint="Separe as etiquetas por vírgula."><input value={d.tagText ?? d.etiquetas?.join(', ') ?? ''} onChange={e=>change('tagText',e.target.value)}/></Field>
      <div className="sf-grid"><Choices label="Profundidade" value={d.profundidade} choices={depth} change={v=>change('profundidade',v)} empty="Não avaliada"/><Choices label="Importância clínica" value={d.clinica} choices={importance} change={v=>change('clinica',v)} empty="Não avaliada"/><Choices label="Importância para a prova" value={d.prova} choices={importance} change={v=>change('prova',v)} empty="Não avaliada"/></div>
      {(d.prova || d.referencia) && <Field label="Referência para a relevância"><input value={d.referencia||''} onChange={e=>change('referencia',e.target.value)}/></Field>}
      <div className="sf-grid"><Choices label="Estado administrativo" choices={admin} value={d.estado||'ativo'} change={v=>change('estado',v)}/>{(d.tipo||'unidade')==='unidade' && <Field label="Limite de manutenção em dias"><input type="number" min="1" max="180" value={d.limite_dias??''} onChange={e=>change('limite_dias',e.target.value?Number(e.target.value):'')}/></Field>}</div>
      <div className="sf-options"><label className="sf-check"><input type="checkbox" checked={!!d.favorito} onChange={e=>change('favorito',e.target.checked)}/>Favorito</label>{(d.tipo||'unidade')==='unidade' && <label className="sf-check"><input type="checkbox" checked={!!d.previo} onChange={e=>change('previo',e.target.checked)}/>Conhecimento prévio relatado</label>}</div>
      {(d.tipo||'unidade')==='unidade' && <><Select label="Prioridade manual" value={d.prioridade_manual} options={['P1','P2','P3','P4','P5']} empty="Usar recomendação do sistema" change={v=>change('prioridade_manual',v)}/>{d.prioridade_manual && <Field label="Justificativa da prioridade"><input required value={d.motivo_prioridade||''} onChange={e=>change('motivo_prioridade',e.target.value)}/></Field>}</>}
      <Field label="Observações"><textarea value={d.observacoes||''} onChange={e=>change('observacoes',e.target.value)}/></Field></div></details></>}</>}
      <div className="sf-actions"><button type="button" className="sf-btn" disabled={busy} onClick={close}>Cancelar</button><button className="sf-btn primary" disabled={busy}>{busy?'Salvando…':mode==='split'?'Confirmar subdivisão':'Salvar'}</button></div>
      </form></Modal>
  }
  const sel=selected && summary(selected), selRecords=selected?db.REGISTROS.filter((r:any)=>r.conteudo_id===selected.id).sort((a:any,b:any)=>b.data.localeCompare(a.data)):[], selGoals=selected?db.OBJETIVOS.filter((o:any)=>o.conteudo_id===selected.id):[]
  return <section className="sf">{selected?<><button className="sf-btn subtle" onClick={()=>navigate('conhecimentos')}>Voltar ao mapa</button><header className="sf-head"><div><p>{locationOf(selected,byId)}</p><h1>{selected.nome}</h1></div><div className="sf-inline"><button className="sf-btn" onClick={()=>begin('content',selected)}>Editar</button>{selected.tipo==='unidade' && selected.estado==='ativo' && <button className="sf-btn primary" onClick={()=>navigate('registrar',selected.id)}>Registrar estudo</button>}</div></header>
      <article className="sf-box"><div className="sf-cardtitle"><h2>Perfil do conhecimento</h2><span className="sf-tag">{admin[selected.estado]}</span></div>
      <div className="sf-options">{(selected.etiquetas||[]).map((t:string)=><span key={t} className="sf-tag lilac">{t}</span>)}</div>
      <DataList items={[[ 'Tipo',kind[selected.tipo] ],['Importância clínica',importance[selected.clinica]||'Não avaliada'],['Importância para a prova',importance[selected.prova]||'Não avaliada'],['Profundidade',depth[selected.profundidade]||'Não avaliada']]}/>
      {sel && <><DataList items={[[ 'Situação',sel.situacao ],['Confiabilidade',sel.confiabilidade],['Dificuldade',sel.dificuldade||'Não avaliada'],['Última recordação',sel.recordacao||'Não avaliada'],['Nível de retenção',sel.nivel||'Sem ciclo'],['Janela sugerida',sel.inicio_janela?displayDate(sel.inicio_janela)+' – '+displayDate(sel.fim_janela):'Sem janela'],['Último contato',displayDate(sel.ultimo_contato)],['Última revisão completa',displayDate(sel.ultima_revisao)],['Questões vinculadas',selRecords.reduce((n:number,r:any)=>n+(Number(r.questoes)||0),0)],['Prioridade',sel.prioridade||'Sem recomendação']]}/><p className="sf-hint">{sel.justificativa}</p></>}
      {selected.observacoes && <p>{selected.observacoes}</p>}{selected.tipo==='unidade'?<button className="sf-btn subtle" onClick={()=>begin('split',selected)}>Subdividir unidade</button>:<button className="sf-btn subtle" onClick={()=>begin('content',{pai_id:selected.id,tipo:'unidade'})}>Adicionar conteúdo neste grupo</button>}</article>
      {selected.tipo!=='unidade' && <article className="sf-box"><h2>Conteúdos deste grupo</h2>{(children.get(selected.id)||[]).map(c=><div key={c.id}>{row(c)}</div>)}{!children.get(selected.id)?.length && <p className="sf-hint">O grupo ainda pode ser detalhado.</p>}</article>}
      {sel && <article className="sf-box"><div className="sf-cardtitle"><h2>Objetivos essenciais</h2><button className="sf-btn" onClick={()=>begin('objective',{conteudo_id:selected.id,situacao:'Não avaliado'})}><Plus size={15}/>Objetivo</button></div>{selGoals.length?selGoals.map((o:any)=><button className="sf-item" key={o.id} onClick={()=>begin('objective',o)}><strong>{o.descricao}</strong><span className="sf-tag">{o.situacao}</span></button>):<p className="sf-hint">Cadastre objetivos quando quiser acompanhar competências específicas.</p>}</article>}
      <article className="sf-box"><div className="sf-cardtitle"><h2>Trajetória</h2><span className="sf-meta">{selRecords.length} registro(s)</span></div>{selRecords.length?selRecords.map((r:any)=><div className="sf-record" key={r.id}><div className="sf-row"><strong>{r.atividade}</strong><span>{displayDate(r.data)}</span></div><p className="sf-hint">{[r.finalidade,r.progresso,r.recordacao&&'Recordação: '+r.recordacao].filter(Boolean).join(' · ')}</p>{r.observacoes && <p>{r.observacoes}</p>}</div>):<p className="sf-hint">Os estudos vinculados a este conteúdo aparecerão aqui.</p>}</article>
      {!!sel?.erros?.length && <article className="sf-box"><h2>Erros associados</h2>{sel.erros.map((e:any)=><p key={e.id}>{e.descricao} · {e.situacao}</p>)}</article>}
    </>:<><header className="sf-head"><div><h1>Conhecimentos</h1><p>Organize os assuntos e acompanhe a trajetória de cada unidade.</p></div><button className="sf-btn primary" onClick={()=>begin('content',{tipo:'unidade'})}><Plus size={17}/>Adicionar assunto</button></header>
      <article className="sf-box"><div className="sf-tabs">{([['mapa','Mapa geral',FolderTree],['lista','Todos',List],['fila','Fila de aprendizagem',Layers3],['favoritos','Favoritos',Star]] as const).map(([id,label,Icon])=><button key={id} aria-pressed={view===id} onClick={()=>setView(id)}><Icon size={15}/> {label}</button>)}</div>
      <div className="sf-tools"><Field label="Buscar no mapa"><input type="search" placeholder="Nome, área ou etiqueta" value={query} onChange={e=>setQuery(e.target.value)}/></Field><Choices label="Estado" choices={admin} value={state} empty="Todos os estados" change={setState}/><Choices label="Ordenar por" choices={{nome:'Nome',prioridade:'Prioridade',recente:'Mais recentes'}} value={order} change={setOrder}/></div>
      <div className="sf-cardtitle"><h2>{view==='mapa'?'Mapa da medicina':view==='fila'?'Fila de aprendizagem':view==='favoritos'?'Favoritos':'Todos os conhecimentos'}</h2><button className="sf-btn subtle" onClick={()=>begin('bulk',{tipo:'unidade'})}><Plus size={14}/>Cadastro em massa</button></div>
      {filtered.length?view==='mapa' && !normalized && state==='ativo' && order==='nome'?tree(''):filtered.map((c:any)=><div key={c.id}>{row(c)}</div>):<div className="sf-empty"><BookOpen size={26}/><h3>{!db.CONTEUDOS.length?'Seu mapa começa com um assunto':'Nenhum conhecimento nesta seleção'}</h3><p className="sf-hint">{!db.CONTEUDOS.length?'Cadastre uma área, um tema ou uma unidade.':'Altere os filtros ou cadastre um assunto.'}</p></div>}</article></>}
    {notice && <p role="status" className="sf-note">{notice}</p>}{editor()}</section>
}
