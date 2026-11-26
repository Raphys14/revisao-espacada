import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, CalendarDays, Check, ClipboardCopy, Eye, Plus, Trash2 } from 'lucide-react'
import { recordStudy, upsertError, upsertObjective } from './domain.js'
import { DataList, Field, Modal, Select, displayDate, localDate, locationOf, opt, readError } from './Knowledge'
import type { PageProps } from './Knowledge'

const blankEntry = (unitId?:string) => ({
  id:crypto.randomUUID(),conteudo_id:unitId||'',atividade:'Estudo novo',metodos:[] as string[],recordacao:'Não avaliada',
  progresso:'',escopo:'Direcionadas',questoes:'',acertos:'',dificuldade:'Não avaliada',compreensao:'Não avaliada',
  aplicacao:'Não avaliada',finalidade:'',evidencias:[] as string[],tipo_dificuldade:'',observacoes:'',excecao:'',
  justificativa:'',nivel_entrada:'',objetivos_ids:[] as string[],goalRatings:{} as Record<string,string>,
  errorText:'',correctText:'',errorId:'',errorUnit:'',
})
type Entry=ReturnType<typeof blankEntry>
type Preview={base:any,next:any,ids:string[],date:string,errors:string[],demo:boolean}
const hasQuestions=(kind:string)=>['Questões','Simulado','Avaliação diagnóstica'].includes(kind)
const toggle=(arr:string[],value:string)=>arr.includes(value)?arr.filter(s=>s!==value):[...arr,value]
function Checks({name,options,value,onChange}:{name:string,options:string[],value:string[],onChange:(values:string[])=>void}){
  return <fieldset className="sf-checks"><legend>{name}</legend><div className="sf-options">{options.map(o=><label key={o} className="sf-check"><input type="checkbox" checked={value.includes(o)} onChange={()=>onChange(toggle(value,o))}/>{o}</label>)}</div></fieldset>
}
function report(p:Preview,saved:boolean){
  const session=p.next.SESSOES.find((x:any)=>x.data===p.date)
  const lines=['FINALIZAÇÃO DO ESTUDO',p.demo?'Demonstração com dados fictícios.':saved?'Registro já salvo no Google Sheets.':'Rascunho ainda não salvo.', 'Data: '+displayDate(p.date),'Tempo total estudado no dia: '+(session?.minutos===''||session?.minutos==null?'Não informado':session.minutos+' min')]
  for(const [i,id] of p.ids.entries()){
    const r=p.next.REGISTROS.find((x:any)=>x.id===id),name=p.next.CONTEUDOS.find((x:any)=>x.id===r.conteudo_id)?.nome||'Questões mistas'
    lines.push('','ASSUNTO '+(i+1),'Conteúdo: '+name,'Atividade: '+r.atividade)
    if(saved)lines.push('Identificador do registro: '+id)
    for(const [label,value] of [['Metodologias',r.metodos?.join(', ')],['Finalidade',r.finalidade],['Recordação sem consulta',r.recordacao],['Dificuldade',r.dificuldade],['Progresso',r.progresso],['Compreensão',r.compreensao],['Aplicação prática',r.aplicacao],['Evidências',r.evidencias?.join(', ')],['Tipo de dificuldade',r.tipo_dificuldade],['Observações',r.observacoes]])if(value)lines.push(label+': '+value)
    if(r.questoes!=='' && r.questoes!=null)lines.push('Questões: '+r.questoes+'; acertos: '+(r.acertos===''||r.acertos==null?'Não informados':r.acertos)+'.')
    if(r.objetivos_ids?.length)lines.push('Objetivos avaliados: '+r.objetivos_ids.map((id:string)=>{const o=p.next.OBJETIVOS.find((x:any)=>x.id===id);return o?o.descricao+' ('+o.situacao+')':id}).join(', '))
    if(p.errors[i])lines.push('Erro importante: '+p.errors[i])
  }
  lines.push('','ORIENTAÇÃO AO CHATGPT',p.demo?'Este exemplo pertence à demonstração. Não o inclua no histórico pessoal.':'Consulte meu histórico e os identificadores antes de propor alterações. Analise as evidências disponíveis, prioridades e janelas flexíveis. Apresente as alterações propostas e aguarde minha aprovação. Evite duplicar registros e preserve como desconhecidos os resultados que não informei.')
  return lines.join('\n')
}

export default function Register({db,save,navigate,selectedId,demo}:PageProps){
  const [date,setDate]=useState(localDate),[minutes,setMinutes]=useState(''),[durationMode,setDurationMode]=useState('manter')
  const [entries,setEntries]=useState<Entry[]>(()=>[blankEntry(selectedId)])
  const [preview,setPreview]=useState<Preview|null>(null),[done,setDone]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[feedback,setFeedback]=useState('')
  const byId=useMemo(()=>new Map<string,any>(db.CONTEUDOS.map((u:any)=>[u.id,u])),[db.CONTEUDOS])
  const units=useMemo(()=>db.CONTEUDOS.filter((u:any)=>u.tipo==='unidade'&&u.estado==='ativo').sort((a:any,b:any)=>a.nome.localeCompare(b.nome,'pt-BR')),[db.CONTEUDOS])
  const previous=db.SESSOES.find((s:any)=>s.data===date),hasTime=previous && previous.minutos!=='' && previous.minutos!=null
  useEffect(()=>{setEntries([blankEntry(selectedId)]);setDone(false);setPreview(null);setError('')},[selectedId])
  const update=(id:string,fields:Partial<Entry>)=>setEntries(rows=>rows.map(r=>r.id===id?{...r,...fields}:r))
  function unitSelect(label:string,value:string,onChange:(v:string)=>void,required=false){
    return <Field label={label}><select required={required} value={value} onChange={e=>onChange(e.target.value)}><option value="">{required?'Selecione uma unidade':'Sem vínculo individual'}</option>{units.map((u:any)=><option key={u.id} value={u.id}>{u.nome} · {locationOf(u,byId)}</option>)}</select></Field>
  }
  function prepare(e:FormEvent){
    e.preventDefault();setError('');setFeedback('')
    try{
      if(date>localDate())throw Error('Use a data em que a atividade foi realizada.')
      const records=entries.map(r=>{
        const {errorText,correctText,errorId,errorUnit,goalRatings,...row}=r
        return {...row,objetivos_ids:Object.keys(goalRatings).filter(k=>goalRatings[k]),...(r.escopo==='Mistas'?{conteudo_id:'',progresso:'',recordacao:'Não avaliada',dificuldade:'Não avaliada',compreensao:'Não avaliada',aplicacao:'Não avaliada',objetivos_ids:[],nivel_entrada:'',excecao:'',justificativa:''}:{})}
      })
      let next=recordStudy(db,{data:date,minutos:hasTime && durationMode==='manter'?'':minutes,modo_tempo:durationMode,registros:records})
      const errors:string[]=[]
      for(const r of entries){
        for(const id of Object.keys(r.goalRatings)){
          const goal=db.OBJETIVOS.find((o:any)=>o.id===id)
          if(r.escopo!=='Mistas' && goal?.conteudo_id===r.conteudo_id && r.goalRatings[id])next=upsertObjective(next,{...goal,situacao:r.goalRatings[id]})
        }
        const unitId=r.escopo==='Mistas'?r.errorUnit:r.conteudo_id
        if(r.errorId){
          const prev=next.ERROS.find((x:any)=>x.id===r.errorId)
          if(!prev||prev.conteudo_id!==unitId)throw Error('Revise o vínculo da recorrência com a unidade.')
          next=upsertError(next,{...prev,recorrencias:Number(prev.recorrencias)+1,ultima_ocorrencia:[prev.ultima_ocorrencia||prev.data,date].sort().at(-1),data:[prev.data,date].sort()[0],situacao:'Em reforço'});errors.push(prev.descricao)
        } else if(r.errorText.trim()){
          next=upsertError(next,{data:date,conteudo_id:unitId,descricao:r.errorText.trim(),conceito:r.correctText.trim(),tipo_dificuldade:r.tipo_dificuldade});errors.push(r.errorText)
        } else errors.push('')
      }
      setPreview({base:db,next,ids:entries.map(r=>r.id),date,errors,demo});setDone(false)
    }catch(ex){setError(readError(ex))}
  }
  async function confirm(){
    if(!preview||busy)return
    setError('');setBusy(true)
    try{
      if(preview.demo!==demo || JSON.stringify(preview.base)!==JSON.stringify(db))throw Error('A base mudou. Volte ao formulário e gere uma nova prévia com os dados atuais.')
      await save(preview.next);setDone(true);setFeedback('')
    }catch(ex){setError(readError(ex))}finally{setBusy(false)}
  }
  async function copy(){
    if(!preview)return
    try{await navigator.clipboard.writeText(report(preview,done));setFeedback('Texto copiado.')}catch{setFeedback('Selecione e copie o texto disponível em “Texto para o ChatGPT”.')}
  }
  function reset(){setPreview(null);setDone(false);setEntries([blankEntry()]);setError('');setFeedback('');setMinutes('');setDurationMode('manter')}
  const addStudy=<button type="button" className="sf-btn" onClick={()=>setEntries(rows=>[...rows,blankEntry()])}><Plus size={16}/>Adicionar outro assunto</button>
  return <section className="sf"><header className="sf-head"><div><h1>Registrar estudo</h1><p>Reúna as atividades de um dia em um único lançamento.</p></div></header>
  {!preview && error && <div role="alert" className="sf-error">{error}</div>}
  {done && preview?<article className="sf-box sf-stack"><div className="sf-row"><h2><Check size={19}/> {demo?'Registro salvo na demonstração':'Registro confirmado no Google Sheets'}</h2><span className="sf-meta">{displayDate(preview.date)}</span></div><p>{preview.ids.length} atividade(s) vinculada(s) à sessão diária.</p><details className="sf-details"><summary>Texto para o ChatGPT</summary><pre className="sf-copy">{report(preview,true)}</pre></details><div className="sf-inline"><button className="sf-btn" onClick={copy}><ClipboardCopy size={16}/>Copiar registro para o ChatGPT</button><button className="sf-btn" onClick={()=>navigate('historico')}>Ver histórico</button><button className="sf-btn primary" onClick={reset}>Novo registro</button></div>{feedback && <p role="status">{feedback}</p>}</article>:
  <form onSubmit={prepare}><article className="sf-box"><div className="sf-cardtitle"><h2><CalendarDays size={18}/> Sessão diária</h2></div><div className="sf-grid"><Field label="Data do estudo"><input type="date" required max={localDate()} value={date} onChange={e=>{setDate(e.target.value);setMinutes('');setDurationMode('manter')}}/></Field>
    {hasTime && <Field label="Tempo já registrado no dia"><select value={durationMode} onChange={e=>setDurationMode(e.target.value)}><option value="manter">Manter {previous.minutos} min</option><option value="corrigir">Corrigir o total</option><option value="incrementar">Somar mais tempo</option></select></Field>}
    {(!hasTime||durationMode!=='manter')&&<Field label={durationMode==='incrementar'?'Minutos a acrescentar':'Tempo total do dia em minutos'}><input type="number" min="0" max="1440" step="1" required={!!hasTime && durationMode!=='manter'} placeholder="Opcional" value={minutes} onChange={e=>setMinutes(e.target.value)}/></Field>}</div></article>
    {entries.map((r,index)=>{
      const set=(field:keyof Entry,v:any)=>update(r.id,{[field]:v}),multi=r.escopo==='Mistas',asks=hasQuestions(r.atividade)
      const goals=db.OBJETIVOS.filter((o:any)=>o.conteudo_id===r.conteudo_id),allErrors=db.ERROS.filter((x:any)=>x.conteudo_id===(multi?r.errorUnit:r.conteudo_id))
      return <article key={r.id} className="sf-box sf-stack"><div className="sf-row"><h2><BookOpen size={18}/> Assunto {index+1}</h2>{entries.length>1 && <button type="button" className="sf-btn subtle" aria-label={'Remover assunto '+(index+1)} onClick={()=>setEntries(rows=>rows.filter(a=>a.id!==r.id))}><Trash2 size={15}/>Remover</button>}</div>
        <div className="sf-grid"><Select label="Atividade realizada" value={r.atividade} options={opt('atividade')} change={v=>update(r.id,{atividade:v,escopo:hasQuestions(v)?r.escopo:'Direcionadas',nivel_entrada:'',excecao:'',justificativa:'',...(!hasQuestions(v)?{questoes:'',acertos:''}:{})})}/>
          {asks&&<Select label="Tipo de questões" value={r.escopo} options={opt('escopo')} change={v=>update(r.id,{escopo:v,conteudo_id:'',goalRatings:{},errorId:'',errorUnit:''})}/>}
          {!multi && unitSelect('Unidade de aprendizagem',r.conteudo_id,v=>update(r.id,{conteudo_id:v,goalRatings:{},errorId:''}),true)}</div>
        {!multi&&!units.length && <p className="sf-hint">O mapa precisa de uma unidade para este registro. <button type="button" className="sf-btn subtle" onClick={()=>navigate('conhecimentos','new')}>Adicionar assunto</button></p>}
        {!multi&&<div className="sf-grid"><Select label="Progresso" required value={r.progresso} empty="Selecione" options={opt('progresso')} change={v=>set('progresso',v)}/><Select label="Recordação sem consulta" value={r.recordacao} options={opt('recordacao')} change={v=>set('recordacao',v)}/><Select label="Dificuldade percebida" value={r.dificuldade} options={opt('dificuldade')} change={v=>set('dificuldade',v)}/></div>}
        {asks&&<div className="sf-grid"><Field label="Questões realizadas"><input type="number" required={r.atividade!=='Avaliação diagnóstica'} min="0" step="1" value={r.questoes} onChange={e=>set('questoes',e.target.value)}/></Field><Field label="Acertos"><input type="number" min="0" max={r.questoes||undefined} step="1" placeholder="Opcional" value={r.acertos} onChange={e=>set('acertos',e.target.value)}/></Field></div>}
        {multi&&<p className="sf-hint">O resultado deste bloco entra nas estatísticas gerais de questões.</p>}
        <details className="sf-details"><summary>Registro detalhado e erros importantes</summary><div className="sf-stack">
          <Checks name="Metodologias utilizadas" options={opt('metodos')} value={r.metodos} onChange={v=>set('metodos',v)}/>
          <div className="sf-grid"><Select label="Finalidade estratégica" value={r.finalidade} empty={multi?'Não informada':'Usar sugestão do sistema'} options={opt('finalidade')} change={v=>set('finalidade',v)}/>{!multi&&<><Select label="Compreensão" value={r.compreensao} options={opt('compreensao')} change={v=>set('compreensao',v)}/><Select label="Aplicação prática" value={r.aplicacao} options={opt('aplicacao')} change={v=>set('aplicacao',v)}/><Select label="Tipo de dificuldade" value={r.tipo_dificuldade} empty="Não identificado" options={opt('tipo_dificuldade')} change={v=>set('tipo_dificuldade',v)}/></>}</div>
          {!multi&&<><Checks name="Evidências disponíveis" options={opt('evidencias')} value={r.evidencias} onChange={v=>set('evidencias',v)}/>
            {goals.length>0 && <fieldset className="sf-checks"><legend>Objetivos avaliados nesta atividade</legend><div className="sf-grid">{goals.map((o:any)=><Select key={o.id} label={o.descricao} value={r.goalRatings[o.id]||''} empty="Não avaliar agora" options={opt('objetivo')} change={v=>set('goalRatings',{...r.goalRatings,[o.id]:v})}/>)}</div></fieldset>}
            {r.atividade==='Avaliação diagnóstica' && <Field label="Nível inicial fundamentado"><select value={r.nivel_entrada} onChange={e=>set('nivel_entrada',e.target.value)}><option value="">Usar a regra padrão</option>{[2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></Field>}
            {['Revisão','Revisão surpresa'].includes(r.atividade)&&<Select label="Ajuste excepcional de retenção" value={r.excecao} empty="Usar a regra padrão" options={opt('excecao')} change={v=>set('excecao',v)}/>}
            {(r.excecao||r.nivel_entrada)&&<Field label="Justificativa do ajuste"><input required value={r.justificativa} onChange={e=>set('justificativa',e.target.value)}/></Field>}</>}
          <Field label="Observações ou dúvidas" hint="Registre somente informações de aprendizagem, sem identificar pacientes."><textarea value={r.observacoes} onChange={e=>set('observacoes',e.target.value)}/></Field>
          <details className="sf-details"><summary>Caderno de erros</summary><div className="sf-stack">{multi&&unitSelect('Unidade relacionada ao erro',r.errorUnit,v=>update(r.id,{errorUnit:v,errorId:''}))}
            {allErrors.length>0&&<Field label="Erro já registrado"><select value={r.errorId} onChange={e=>set('errorId',e.target.value)}><option value="">Cadastrar novo erro, se necessário</option>{allErrors.map((x:any)=><option key={x.id} value={x.id}>{x.descricao}</option>)}</select></Field>}
            {r.errorId?<p className="sf-hint">Esta ocorrência ficará vinculada ao erro já registrado.</p>:<><Field label="Descrição do erro importante"><input value={r.errorText} onChange={e=>set('errorText',e.target.value)}/></Field>{r.errorText&&<Field label="Conceito correto"><input value={r.correctText} onChange={e=>set('correctText',e.target.value)}/></Field>}</>}</div></details>
        </div></details></article>
    })}<div className="sf-row">{addStudy}<button className="sf-btn primary"><Eye size={16}/>Revisar antes de salvar</button></div></form>}
    {preview&&!done && <Modal busy={busy} title="Conferir lançamento" close={()=>{setPreview(null);setFeedback('');setError('')}}>{error&&<div role="alert" className="sf-error">{error}</div>}<p className="sf-hint">{demo?'Prévia da demonstração':'Rascunho ainda não salvo'} · {displayDate(preview.date)}</p>
      <DataList items={[[ 'Atividades',preview.ids.length ],['Tempo total do dia',(()=>{const m=preview.next.SESSOES.find((s:any)=>s.data===preview.date)?.minutos;return m===''||m==null?'Não informado':m+' min'})()]]}/>
      {preview.ids.map((id,i)=>{const r=preview.next.REGISTROS.find((x:any)=>x.id===id);return <div className="sf-record" key={id}><div className="sf-row"><strong>{byId.get(r.conteudo_id)?.nome||'Questões mistas'}</strong><span className="sf-tag">{r.atividade}</span></div><p className="sf-hint">{[r.progresso,r.recordacao,r.finalidade,r.questoes!==''&&r.questoes!=null?r.questoes+' questões':''].filter(Boolean).join(' · ')}</p>{r.inicio_janela && <p className="sf-hint">Janela sugerida de {displayDate(r.inicio_janela)} a {displayDate(r.fim_janela)}.</p>}{preview.errors[i]&&<p>Erro importante: {preview.errors[i]}</p>}</div>})}
      <details className="sf-details"><summary>Texto para o ChatGPT</summary><pre className="sf-copy">{report(preview,false)}</pre></details><div className="sf-actions"><button className="sf-btn" disabled={busy} onClick={copy}><ClipboardCopy size={15}/>Copiar registro para o ChatGPT</button><button className="sf-btn" disabled={busy} onClick={()=>{setPreview(null);setError('');setFeedback('')}}>Voltar ao formulário</button><button className="sf-btn primary" disabled={busy} onClick={confirm}>{busy?'Salvando…':'Confirmar registro'}</button></div>{feedback&&<p role="status">{feedback}</p>}</Modal>}
  </section>
}
