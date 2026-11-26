import test from 'node:test'
import assert from 'node:assert/strict'
import {step, LEVELS,VERSION,deriveUnit,priorities,stats,recordStudy,correctRecord,upsertContent,splitUnit,upsertObjective,upsertError,auditMonth} from '../src/domain.js'

function fixture() {
  return {CONTEUDOS:[{id:'resp',tipo:'area',nome:'Respiratório',estado:'ativo'},
    {id:'u',nome:'Mecânica',tipo:'unidade',pai_id:'resp',estado:'ativo',profundidade:'essencial'},
    {id:'v',nome:'Outras curvas',tipo:'unidade',pai_id:'resp',estado:'ativo',profundidade:'aprofundamento'}],
    SESSOES:[],REGISTROS:[],OBJETIVOS:[],ERROS:[],AUDITORIA:[],CONFIGURACOES:[]}
}
const study=(db,data,extra={},minutes=undefined)=>recordStudy(db,{data,minutos:minutes,registros:[{conteudo_id:'u',atividade:'Estudo novo',progresso:'Completo',...extra}]})
const review={atividade:'Revisão',progresso:'Completo',recordacao:'Lembrei facilmente',algoritmo:VERSION}
const strong={...review,evidencias:['Casos clínicos'],compreensao:'Segura',aplicacao:'Segura'}
const start='2025-01-01'
const add=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
const first=()=>step(null,{data:start,progresso:'Completo',atividade:'Estudo novo'})

test('todos os oito níveis, limites inferiores e superiores e datas reais da avaliação',()=>{
  let state=first(),day=start
  for(let i=0;i<8;i++){
    assert.equal(state.nivel,i+1)
    assert.equal(state.inicio_janela,add(day,LEVELS[i][0]))
    assert.equal(state.fim_janela,add(day,LEVELS[i][1]))
    day=state.fim_janela
    state=step(state,{...review,data:day})
  }
  assert.equal(state.nivel,8)
  for(let i=0;i<6;i++)state=step(state,{...review,data:state.inicio_janela,recordacao:'Não consegui lembrar'})
  assert.equal(state.nivel,1)
})

test('revisões parciais, precoces e sem recordação preservam a janela anterior',()=>{
  const state=step(first(),{...review,data:'2025-01-03'})
  for(const r of [{...review,data:'2025-01-04'},{...review,data:'2025-01-14',progresso:'Parcial'},{...review,data:'2025-01-17',recordacao:'Não avaliada'}]){
    const next=step(state,r)
    assert.deepEqual([next.nivel,next.inicio_janela,next.fim_janela],[state.nivel,state.inicio_janela,state.fim_janela])
    assert.equal(next.ultimo_contato,r.data)
    assert.equal(next.ultima_revisao,r.progresso==='Parcial'?state.ultima_revisao:r.data)
  }
})

test('regressão de um ou dois níveis mesmo em revisões precoces; esquecimento crítico justificado',()=>{
  const state={...first(),nivel:6}
  assert.equal(step(state,{...review,data:start,recordacao:'Lembrei parcialmente'}).nivel,5)
  assert.equal(step(state,{...review,data:start,recordacao:'Não consegui lembrar'}).nivel,4)
  assert.equal(step(state,{...review,data:start,recordacao:'Não consegui lembrar',excecao:'Reiniciar',justificativa:'Lacuna essencial confirmada'}).nivel,1)
})

test('esforço exige evidências espaçadas; avanço duplo exige exceção e justificativa',()=>{
  const a=step(first(),{...strong,data:'2025-01-03'})
  assert.equal(step(a,{...strong,data:a.inicio_janela,recordacao:'Lembrei com esforço'}).nivel,3)
  assert.equal(step(first(),{...review,data:'2025-01-03',recordacao:'Lembrei com esforço'}).nivel,1)
  assert.equal(step(a,{...strong,data:'2025-03-01',excecao:'Avançar dois níveis',justificativa:'Teste clínico representativo'}).nivel,4)
  assert.equal(step(a,{...strong,data:a.inicio_janela,excecao:'Avançar dois níveis',justificativa:'Teste'}).nivel,3)
})

test('primeira oportunidade, diagnóstico fundamentado, teto de manutenção e versão',()=>{
  assert.equal(first().nivel,1)
  assert.equal(step(null,{...strong,data:start}).nivel,1)
  assert.equal(step(null,{...strong,data:start,atividade:'Avaliação diagnóstica',nivel_entrada:4,justificativa:'Casos representativos'}).nivel,4)
  const s=step({...first(),nivel:7},{...review,data:'2025-01-04'},{limit:90})
  assert.equal(s.inicio_janela,s.fim_janela)
  assert.equal(s.fim_janela,add('2025-01-04',90))
  assert.throws(()=>step(null,{...review,data:start,algoritmo:'2.0'}),/Versão/)
})

test('períodos sem estudo não avançam nem punem a unidade',()=>{
  const db=study(fixture(),start)
  const at=deriveUnit(db,'u','2026-06-10')
  assert.equal(at.estado_janela,'Janela ultrapassada');assert.equal(at.nivel,1);assert.equal(at.fim_janela,'2025-01-04')
  assert.equal(at.situacao,'Estudada, ainda não avaliada')
})

test('cadastro, duplicidade, edição, etiquetas, pausa do ramo, retomada e arquivamento',()=>{
  let db=upsertContent(fixture(),{nome:'Níveis de pressão',pai_id:'resp',etiquetas:['UTI','UTI']})
  const u=db.CONTEUDOS.at(-1)
  assert.equal(u.tipo,'unidade');assert.deepEqual(u.etiquetas,['UTI'])
  assert.throws(()=>upsertContent(db,{nome:'NIVEIS DE PRESSÃO',pai_id:'resp'}),/existe/)
  db=upsertContent(db,{id:u.id,nome:'Curvas',estado:'pausado'})
  assert.ok(!priorities(db).some(x=>x.id===u.id))
  db=upsertContent(db,{id:u.id,estado:'ativo'})
  assert.ok(priorities(db).some(x=>x.id===u.id))
  db=upsertContent(db,{id:'resp',estado:'arquivado'});assert.deepEqual(priorities(db),[])
})

test('hierarquia sem ciclos, divisão preserva histórico e não transmite notas',()=>{
  let db=study(fixture(),start,strong)
  db=upsertContent(db,{id:'g',nome:'Subgrupo',pai_id:'resp',tipo:'tema'})
  assert.throws(()=>upsertContent(db,{id:'resp',pai_id:'g'}),/descendente/)
  const before=db.REGISTROS[0]
  db=splitUnit(db,'u',['Elasticidade','Resistência'])
  assert.deepEqual(db.REGISTROS[0],before)
  for(const child of db.CONTEUDOS.filter(c=>c.origem_id==='u')) assert.equal(deriveUnit(db,child.id).situacao,'Não estudada')
  assert.ok(!priorities(db).some(u=>u.id==='u'))
})

test('múltiplas atividades, duração desconhecida, total mantido, corrigido ou incrementado',()=>{
  let db=recordStudy(fixture(),{data:start,minutos:80,registros:[{conteudo_id:'u'},{conteudo_id:'v'}]})
  db=study(db,start,{},99);assert.equal(db.SESSOES[0].minutos,80)
  for(const [modo,minutos,expected] of [['corrigir',60,60],['incrementar',20,80]]) {
    db=recordStudy(db,{data:start,minutos,modo_tempo:modo,registros:[{conteudo_id:'u'}]})
    assert.equal(db.SESSOES[0].minutos,expected)
  }
  db=study(db,'2025-01-03',{atividade:'Prática médica'})
  const out=stats(db);assert.equal(out.minutos,80);assert.equal(out.dias,2)
  assert.equal(db.SESSOES[1].minutos,'');assert.equal(db.SESSOES.length,2)
})

test('questões mistas, direcionadas, resultado desconhecido e ponderação',()=>{
  let db=study(fixture(),start,{atividade:'Questões',questoes:10,acertos:10})
  db=recordStudy(db,{data:start,registros:[{atividade:'Simulado',escopo:'Mistas',questoes:90,acertos:45,progresso:''}]})
  db=study(db,start,{atividade:'Questões',questoes:5})
  assert.equal(stats(db).taxa,55);assert.equal(stats(db).questoes,105)
  assert.equal(deriveUnit(db,'u').registros.length,2);assert.equal(deriveUnit(db,'v').nivel,0)
  assert.throws(()=>study(db,start,{questoes:2,acertos:3}),/acertos/)
  assert.throws(()=>study(db,start,{questoes:-1}),/questões/)
  assert.throws(()=>study(db,start,{escopo:'Mistas',atividade:'Questões'}),/individual/)
})

test('correção de histórico recalcula registros posteriores e preserva trilha e identificadores',()=>{
  let db=study(fixture(),start)
  db=study(db,'2025-01-03',review);db=study(db,'2025-01-08',review)
  const old=db.REGISTROS[1];assert.equal(db.REGISTROS[2].nivel_resultante,3)
  const fixed=correctRecord(db,old.id,{progresso:'Parcial'},'Apenas um objetivo foi revisto.')
  assert.equal(fixed.REGISTROS[2].nivel_resultante,2);assert.equal(fixed.REGISTROS[1].id,old.id)
  assert.equal(db.REGISTROS[1].progresso,'Completo');assert.ok(fixed.AUDITORIA.some(x=>x.antes.id===old.id))
})

test('domínio exige aplicação e recuperação após intervalo; lacuna parcial reabre reforço sem reprogramar',()=>{
  let db=study(fixture(),start,strong)
  assert.equal(deriveUnit(db,'u').situacao,'Em consolidação')
  db=study(db,'2025-01-03',strong);assert.equal(deriveUnit(db,'u').situacao,'Domínio suficiente')
  db=study(db,'2025-02-07',strong);assert.equal(deriveUnit(db,'u').situacao,'Consolidada')
  const prev=deriveUnit(db,'u')
  db=study(db,'2025-02-08',{...strong,progresso:'Parcial',recordacao:'Não consegui lembrar'})
  const now=deriveUnit(db,'u')
  assert.equal(now.situacao,'Necessita recuperação');assert.equal(now.prioridade,'P1');assert.equal(now.fim_janela,prev.fim_janela)
})

test('objetivos podem regredir; ocorrências de um erro se acumulam e resolução exige evidência',()=>{
  let db=study(fixture(),start,strong);db=study(db,'2025-01-04',strong)
  db=upsertObjective(db,{id:'goal',conteudo_id:'u',descricao:'Reconhecer a curva',situacao:'Demonstrado'})
  db=upsertObjective(db,{id:'goal',situacao:'Não demonstrado'})
  assert.equal(deriveUnit(db,'u').situacao,'Necessita recuperação')
  db=upsertError(db,{id:'e',conteudo_id:'u',descricao:'Confusão entre medidas',data:start})
  db=upsertError(db,{id:'e',recorrencias:2,ultima_ocorrencia:'2025-01-02'})
  assert.equal(db.ERROS.length,1);assert.equal(db.ERROS[0].recorrencias,2)
  assert.throws(()=>upsertError(db,{id:'e',situacao:'Resolvido'}),/evidência/)
  db=upsertError(db,{id:'e',situacao:'Resolvido',evidencia:'Dois casos aplicados corretamente.'})
  assert.equal(stats(db).erros_abertos,0)
})

test('cobertura se limita ao mapa, auditoria explicita inferência e filtros não atribuem horas por assunto',()=>{
  const db=study(fixture(),start,{metodos:['Leitura orientada']},40)
  const s=stats(db,{area:'resp',type:'Revisão'});assert.equal(s.registros,0);assert.equal(s.minutos,40)
  assert.deepEqual(stats(db).cobertura,{essenciais:1,estudadas:1})
  assert.equal(stats(db).dominadas,0);assert.equal(stats(db).avaliadas,0)
  const audit=auditMonth(db,'2025-01');assert.match(audit.texto,/40 minutos/);assert.match(audit.texto,/Interpretação pedagógica/)
})

test('validação é atômica, IDs repetidos não são reaplicados e prioridades manuais exigem justificativa',()=>{
  let db=fixture()
  assert.throws(()=>recordStudy(db,{data:'2025-02-30',registros:[{conteudo_id:'u'}]}),/data/)
  assert.throws(()=>recordStudy(db,{data:start,registros:[{conteudo_id:'u'},{conteudo_id:'missing'}]}),/unidade/)
  assert.equal(db.SESSOES.length,0)
  db=study(db,start,{id:'r'})
  assert.throws(()=>study(db,start,{id:'r'}),/existente/)
  assert.throws(()=>upsertContent(db,{id:'u',prioridade_manual:'P1'}),/Justifique/)
  db=upsertContent(db,{id:'u',prioridade_manual:'P4',motivo_prioridade:'Avaliação planejada em outro contexto.'})
  assert.equal(deriveUnit(db,'u').prioridade,'P4')
})
