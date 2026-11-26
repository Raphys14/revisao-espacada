import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Activity,LayoutGrid,BookOpen,CalendarClock,SquarePen,History,BarChart3,Settings,Cloud,FlaskConical,RefreshCw} from 'lucide-react';
import Dashboard from './Dashboard';
import Knowledge from './Knowledge';
import Register from './Register';
import {Reviews,HistoryView,Statistics} from './Views';
import {Setup} from './Setup';
import {seed} from './seed';
import {blankDB} from './common';
import './style.css';

const routes=[['inicio','Início',LayoutGrid],['conhecimentos','Conhecimentos',BookOpen],['revisoes','Revisões',CalendarClock],['registrar','Registrar',SquarePen],['historico','Histórico',History],['estatisticas','Estatísticas',BarChart3]] as const;
const readRoute=()=>location.hash.slice(1).split('/');
function App(){
 const [[raw,id],setRoute]=useState(readRoute);
 const page=routes.some(([key])=>key===raw)||raw==='configuracoes'?raw:'inicio';
 const [mode,setMode]=useState('offline'),[db,setDb]=useState<any>(blankDB),[sync,setSync]=useState(''),[notice,setNotice]=useState(''),[conflict,setConflict]=useState<any>(null);
 const store=useRef<any>(null),busy=useRef(false);
 const go=(p:string,key?:string)=>{location.hash=p+(key?'/'+key:'');setRoute([p,key]);window.scrollTo(0,0)};
 useEffect(()=>{const update=()=>setRoute(readRoute());window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
 const refresh=async()=>{if(mode!=='production'||busy.current)return;busy.current=true;setSync('Atualizando');try{setDb(await store.current.load());setNotice('');setConflict(null);setSync('Sincronizado')}catch(e){setNotice(e.message);setSync('Falha de conexão')}finally{busy.current=false}};
 useEffect(()=>{const update=()=>{if(document.visibilityState==='visible')void refresh()};document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[mode]);
 const save=async(next:any)=>{
   if(mode==='offline')throw Error('Conecte sua planilha ou abra a demonstração.');
   if(busy.current)throw Error('Aguarde a sincronização.');
   if(mode==='demo'){setDb(next);setNotice('Alteração salva na demonstração.');return}
   busy.current=true;setSync('Salvando');
   try{setDb(await store.current.save(db,next));setNotice('Gravação confirmada no Google Sheets.');setConflict(null);setSync('Sincronizado')}
   catch(e){setNotice(e.message);setConflict(e.remote?{remote:e.remote,next}:null);setSync('Gravação pendente de verificação');throw e}
   finally{busy.current=false}
 };
 const connect=(service:any,data:any)=>{store.current=service;setDb(data);setMode('production');setNotice('');setSync('Sincronizado')};
 const demo=()=>{store.current?.disconnect();store.current=null;setDb(seed(true));setMode('demo');setNotice('');setConflict(null);go('inicio')};
 const logout=()=>{store.current?.disconnect();store.current=null;setDb(blankDB());setNotice('');setConflict(null);setMode('offline')};
 const props={db,save,navigate:go,go,selectedId:id,demo:mode==='demo'};
 return <div className="shell"><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>Ir para conteúdo</a><aside><button className="brand" onClick={()=>go('inicio')}><span><Activity size={24}/></span><div>Revisão<br/>Espaçada</div></button><div className="nav-hint">ESPAÇO DE ESTUDO</div><nav aria-label="Navegação principal">{routes.map(([key,label,Icon])=><button key={key} aria-current={page===key?'page':undefined} onClick={()=>go(key)}><Icon size={19}/>{label}</button>)}</nav><button className="settings-nav" aria-current={page==='configuracoes'?'page':undefined} onClick={()=>go('configuracoes')}><Settings size={18}/>Configurações</button></aside>
 <div className="workspace"><div className="utility"><span className="utility-label">Aprendizagem médica <span> / </span> TEMI 2028</span><div className="utility-actions">{mode==='offline'?<><button onClick={demo}><FlaskConical size={16}/> Demonstração</button><button onClick={()=>go('configuracoes')}><Cloud size={16}/> Conectar Google</button></>:<><button onClick={()=>go('configuracoes')}><Settings size={16}/> Configurações</button>{mode==='production'&&<button onClick={refresh}><RefreshCw size={16}/>{sync}</button>}</>}</div></div>
 <main id="main" tabIndex={-1}>{mode==='demo'&&<div className="banner"><FlaskConical size={17}/> Demonstração com dados fictícios. As alterações duram até fechar ou recarregar a página.</div>}{notice&&<div className="banner" role="status">{notice}<button onClick={()=>setNotice('')} aria-label="Dispensar aviso">×</button></div>}{conflict&&<div className="banner">A planilha mudou externamente. <button onClick={()=>{setDb(conflict.remote);setConflict(null);setNotice('Versão atual carregada. Revise o formulário antes de confirmar.')}}>Carregar versão atual</button></div>}
 {page==='inicio'?<Dashboard db={db} go={go}/>:page==='conhecimentos'?<Knowledge {...props}/>:page==='registrar'?<Register {...props}/>:page==='revisoes'?<Reviews {...props}/>:page==='historico'?<HistoryView {...props}/>:page==='estatisticas'?<Statistics {...props}/>:<Setup db={db} mode={mode} save={save} connect={connect} service={store.current} demo={demo} logout={logout} refresh={refresh}/>}
 </main></div></div>
}
createRoot(document.getElementById('root')!).render(<App/>);
