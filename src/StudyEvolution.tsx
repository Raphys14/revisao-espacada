import {stats} from './domain.js'
import {Empty,number,timeLabel,today} from './common'

const label=new Intl.DateTimeFormat('pt-BR',{month:'short',year:'numeric',timeZone:'UTC'})

export function StudyEvolution({db,summary,to,area,type}:any) {
  const months=Object.entries(summary.por_mes).sort(([a],[b])=>a.localeCompare(b)).slice(-12)
  const maximum=Math.max(1,...months.map(([,month]:any)=>month.minutos))
  return <section className="card">
    <div className="section-head"><div><h2>Evolução mensal</h2><p>Até 12 meses do recorte. O tempo diário total inclui todas as áreas e atividades.</p></div></div>
    {months.length===0?<Empty>Registre estudos para acompanhar a evolução.</Empty>:<div className="evolution">
      {months.map(([month,totals]:any)=>{
        const first=new Date(month+'-01T12:00:00Z')
        const end=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).toISOString().slice(0,10)
        const cutoff=[end,to||today(),today()].sort()[0]
        const snapshot=stats(db,{to:cutoff,area,type})
        return <div className="evolution-row" key={month}>
          <div className="evolution-label"><strong>{label.format(first)}</strong><span>{timeLabel(totals.minutos)}</span></div>
          <progress value={totals.minutos} max={maximum} aria-label={'Minutos em '+label.format(first)}/>
          <div className="evolution-meta">
            <span>{number(totals.questoes)} questões</span>
            <span>{number(totals.acertos)} acertos registrados</span>
            <span>{snapshot.dominadas} com domínio suficiente</span>
            <span>{snapshot.consolidadas} consolidadas</span>
          </div>
        </div>
      })}
      <p className="hint">O domínio no fim de cada mês é reconstituído com o histórico e os objetivos e erros cadastrados atualmente.</p>
    </div>}
  </section>
}
