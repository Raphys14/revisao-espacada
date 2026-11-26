import {useState} from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
import {Empty,fmt,shift,today} from './common'

const weekdays=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']
const monthLabel=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})
type Window={id:string,nome:string,inicio_janela:string,fim_janela:string}

function monthFrom(month:string, offset:number) {
  const date=new Date(month+'-01T12:00:00Z')
  date.setUTCMonth(date.getUTCMonth()+offset)
  return date.toISOString().slice(0,7)
}

export function ReviewCalendar({windows,open}:{windows:Window[],open:(id:string)=>void}){
  const now=today()
  const [month,setMonth]=useState(now.slice(0,7))
  const [selected,setSelected]=useState(now)
  const first=month+'-01', last=shift(monthFrom(month,1)+'-01',-1)
  const offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7
  const days=Array.from({length:Number(last.slice(-2))},(_,i)=>shift(first,i))
  const activeOn=(day:string)=>windows.filter(item=>item.inicio_janela && item.inicio_janela<=day && item.fim_janela>=day)
  const current=activeOn(selected)
  function changeMonth(change:number){
    const next=monthFrom(month,change)
    setMonth(next)
    setSelected(next===now.slice(0,7)?now:next+'-01')
  }

  return <section className="card">
    <div className="section-head"><div><h2>Calendário de revisão</h2><p>Selecione um dia para ver as janelas abertas.</p></div></div>
    <div className="calendar-toolbar">
      <button className="secondary" aria-label="Mês anterior" onClick={()=>changeMonth(-1)}><ChevronLeft size={18}/></button>
      <strong aria-live="polite">{monthLabel.format(new Date(first+'T12:00:00Z'))}</strong>
      <button className="secondary" aria-label="Próximo mês" onClick={()=>changeMonth(1)}><ChevronRight size={18}/></button>
    </div>
    <div className="calendar-grid">
      {weekdays.map(day=><span className="calendar-weekday" key={day}>{day}</span>)}
      {Array.from({length:offset},(_,i)=><span key={i} aria-hidden="true"/>)}
      {days.map(day=>{
        const count=activeOn(day).length
        return <button key={day} aria-current={day===now?'date':undefined} aria-pressed={selected===day} aria-label={fmt(day)+' · '+count+' janelas abertas'} onClick={()=>setSelected(day)}>
          {Number(day.slice(-2))}{count>0&&<small>{count}<span> abertas</span></small>}
        </button>
      })}
    </div>
    <h3 className="calendar-selected">Janelas em {fmt(selected)}</h3>
    {current.length?current.map(item=><div className="history-row" key={item.id}><button className="text-link" onClick={()=>open(item.id)}>{item.nome}</button><span>{fmt(item.inicio_janela)} a {fmt(item.fim_janela)}</span></div>):<Empty>Sem janelas abertas neste dia.</Empty>}
  </section>
}
