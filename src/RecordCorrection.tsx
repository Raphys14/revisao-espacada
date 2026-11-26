import {useState} from 'react'
import {OPTIONS,correctRecord,today} from './domain.js'

const questionTypes=['Questões','Simulado','Avaliação diagnóstica']
const formOptions={
  atividade:'Atividade realizada', escopo:'Escopo das questões', progresso:'Progresso',
  recordacao:'Recordação sem consulta', dificuldade:'Dificuldade percebida',
  compreensao:'Compreensão', aplicacao:'Aplicação prática', finalidade:'Finalidade',
  tipo_dificuldade:'Tipo de dificuldade', excecao:'Ajuste excepcional'
}
const personalFields=['recordacao','dificuldade','compreensao','aplicacao','tipo_dificuldade','excecao']
const evaluationFields=['evidencias','objetivos_ids','nivel_entrada','excecao','justificativa',...personalFields]
type Props={record:any,db:any,save:(next:any)=>Promise<void>,close:()=>void}

export function RecordCorrection({record,db,save,close}:Props){
  const [draft,setDraft]=useState(()=>({...record}))
  const [reason,setReason]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const mixed=draft.escopo==='Mistas'
  const scored=questionTypes.includes(draft.atividade)
  const set=(key:string,value:any)=>setDraft(old=>({...old,[key]:value}))
  const fields=Object.entries(formOptions).filter(([key])=>(
    (key!=='escopo'||scored)&&(!mixed||!personalFields.includes(key))&&
    (key!=='excecao'||['Revisão','Revisão surpresa'].includes(draft.atividade))
  ))
  async function submit(e){
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const current=db.REGISTROS.find(row=>row.id===record.id)
      if(JSON.stringify(current)!==JSON.stringify(record)) throw Error('O lançamento mudou. Feche o formulário e abra a versão atual.')
      const patch=Object.fromEntries(['data','conteudo_id','atividade','escopo','progresso','recordacao','dificuldade','compreensao','aplicacao','finalidade','tipo_dificuldade','evidencias','metodos','objetivos_ids','nivel_entrada','excecao','justificativa','observacoes','questoes','acertos'].map(key=>[key,draft[key]]))
      for(const key of ['evidencias','metodos','objetivos_ids']) patch[key] ??= []
      if(!scored) Object.assign(patch,{questoes:'',acertos:'',escopo:'Direcionadas'})
      else for(const key of ['questoes','acertos']) patch[key]=patch[key]===''||patch[key]==null?'':Number(patch[key])
      if(mixed) {
        Object.assign(patch,{conteudo_id:'',progresso:'Completo'})
        for(const key of evaluationFields) patch[key]=Array.isArray(patch[key])?[]:''
      } else if(draft.conteudo_id!==record.conteudo_id) patch.objetivos_ids=[]
      if(draft.atividade!=='Avaliação diagnóstica') patch.nivel_entrada=''
      if(!['Revisão','Revisão surpresa'].includes(draft.atividade)) patch.excecao=''
      if(!patch.excecao&&!patch.nivel_entrada)patch.justificativa=''
      await save(correctRecord(db,record.id,patch,reason))
      close()
    } catch(e){setError(e.message)}finally{setBusy(false)}
  }
  const goals=db.OBJETIVOS.filter(goal=>goal.conteudo_id===draft.conteudo_id)
  const selectedValues=(e:React.ChangeEvent<HTMLSelectElement>)=>Array.from(e.target.selectedOptions).map(o=>o.value)
  return <form className="inline-editor" onSubmit={submit}>
    <h3>Corrigir atividade</h3>
    {error&&<p className="form-wide" role="alert">{error}</p>}
    <label>Data do estudo<input type="date" max={today()} required value={draft.data} onChange={e=>set('data',e.target.value)}/></label>
    {!mixed&&<label>Unidade<select required value={draft.conteudo_id||''} onChange={e=>setDraft(old=>({...old,conteudo_id:e.target.value,objetivos_ids:[]}))}><option value="">Selecione</option>{db.CONTEUDOS.filter(item=>item.tipo==='unidade').map(item=><option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>}
    {fields.map(([key,label])=><label key={key}>{label}<select value={draft[key]||''} onChange={e=>{
      const value=e.target.value
      if(key==='atividade'&&!questionTypes.includes(value))setDraft(old=>({...old,atividade:value,escopo:'Direcionadas'}))
      else set(key,value)
    }}><option value="">Selecione</option>{OPTIONS[key].filter(Boolean).map(option=><option key={option}>{option}</option>)}</select></label>)}
    {scored&&<><label>Questões<input type="number" min={0} value={draft.questoes??''} onChange={e=>set('questoes',e.target.value)}/></label><label>Acertos<input type="number" min={0} max={draft.questoes||undefined} value={draft.acertos??''} onChange={e=>set('acertos',e.target.value)}/></label></>}
    {!mixed&&draft.atividade==='Avaliação diagnóstica'&&<label>Nível de entrada<select value={draft.nivel_entrada||''} onChange={e=>set('nivel_entrada',e.target.value?Number(e.target.value):'')}><option value="">Regra padrão</option>{[2,3,4].map(level=><option key={level}>{level}</option>)}</select></label>}
    {!mixed&&(draft.nivel_entrada||draft.excecao)&&<label>Justificativa do ajuste<input required value={draft.justificativa||''} onChange={e=>set('justificativa',e.target.value)}/></label>}
    <label>Metodologias<select multiple value={draft.metodos||[]} onChange={e=>set('metodos',selectedValues(e))}>{OPTIONS.metodos.map(option=><option key={option}>{option}</option>)}</select></label>
    {!mixed&&<label>Evidências<select multiple value={draft.evidencias||[]} onChange={e=>set('evidencias',selectedValues(e))}>{OPTIONS.evidencias.map(option=><option key={option}>{option}</option>)}</select></label>}
    {!mixed&&goals.length>0&&<label>Objetivos avaliados<select multiple value={draft.objetivos_ids||[]} onChange={e=>set('objetivos_ids',selectedValues(e))}>{goals.map(goal=><option key={goal.id} value={goal.id}>{goal.descricao}</option>)}</select></label>}
    <label>Observações<textarea value={draft.observacoes||''} onChange={e=>set('observacoes',e.target.value)}/></label>
    <label>Motivo da correção<input required value={reason} onChange={e=>setReason(e.target.value)}/></label>
    <div className="actions form-wide"><button disabled={busy} className="primary">Confirmar correção</button><button disabled={busy} type="button" className="secondary" onClick={close}>Cancelar</button></div>
  </form>
}
