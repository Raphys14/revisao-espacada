import {blankDB,today,shift} from './common';
const groups=[
 ['Respiratório','Ventilação mecânica','Insuficiência respiratória','Síndrome do desconforto respiratório agudo','Monitorização respiratória'],
 ['Cardiovascular','Hemodinâmica','Choque','Arritmias','Insuficiência cardíaca','Síndromes coronarianas'],
 ['Infectologia','Sepse','Choque séptico','Microbiologia','Antibioticoterapia','Controle de infecções'],
 ['Renal e metabólico','Lesão renal aguda','Terapia renal substitutiva','Distúrbios hidroeletrolíticos','Distúrbios acidobásicos'],
 ['Neurologia','Neurointensivismo','Coma','Convulsões','Doenças cerebrovasculares','Sedação e analgesia'],
 ['Demais áreas','Hematologia','Hemoterapia','Gastroenterologia','Hepatologia','Endocrinologia','Nutrição','Toxicologia','Imunologia','Oncologia','Outras especialidades'],
 ['Competências transversais','Raciocínio clínico','Farmacologia','Procedimentos','Reanimação cardiopulmonar','Medicina baseada em evidências','Segurança do paciente','Ética médica','Cuidados paliativos','Gestão de terapia intensiva']
];
export function seed(demo=false){
 let db=blankDB();
 const metadata={versao:1,criado_em:'2026-11-26T00:00:00.000Z',alterado_em:'2026-11-26T00:00:00.000Z'};
 db.CONFIGURACOES=[{...metadata,id:'schema',chave:'schema',valor:'1.0'},{...metadata,id:'algoritmo',chave:'algoritmo',valor:'1.0'}];
 db.CONTEUDOS=groups.flatMap(([nome,...topics],i)=>[{...metadata,id:'area-'+i,nome,tipo:'area',estado:'ativo'},...topics.map((n,j)=>({...metadata,id:'tema-'+i+'-'+j,pai_id:'area-'+i,nome:n,tipo:'tema',estado:'ativo'}))]);
 if(!demo)return db;
 const units=[['Driving pressure e complacência','tema-0-0','essencial'],['Ventilação protetora na SDRA','tema-0-2','essencial'],['Análise acidobásica à beira leito','tema-3-3','essencial'],['Avaliação da perfusão no choque','tema-1-1','essencial'],['Uso racional de antimicrobianos','tema-2-3','complementar'],['Indicações de ECMO','tema-0-0','aprofundamento']];
 db.CONTEUDOS.push(...units.map(([nome,pai_id,profundidade],i)=>({...metadata,id:'demo-'+i,nome,pai_id,profundidade,tipo:'unidade',estado:'ativo',clinica:i<4?'alta':'moderada'})));
 for(const [index,[offset,minutos,unit,atividade,recordacao,questoes,acertos]] of [
 [-12,65,1,'Estudo novo','Não avaliada',0,0],[-6,50,0,'Estudo novo','Não avaliada',0,0],[-5,120,2,'Estudo novo','Não avaliada',0,0],[-3,75,4,'Estudo novo','Não avaliada',0,0],[-2,105,1,'Questões','Lembrei com esforço',20,16],[-1,45,0,'Revisão','Não consegui lembrar',0,0], [0,75,3,'Estudo novo','Não avaliada',0,0]
 ].entries()){
   const data=shift(today(),Number(offset)),sessao_id='demo-s-'+index;
   db.SESSOES.push({...metadata,id:sessao_id,data,minutos});
   db.REGISTROS.push({...metadata,id:'demo-r-'+index,sessao_id,data,conteudo_id:'demo-'+unit,atividade,progresso:'Completo',recordacao,questoes,acertos,escopo:questoes?'Direcionadas':undefined,origem:'Aplicativo',algoritmo:'1.0'});
 }
 return db;
}
