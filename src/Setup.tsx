import React,{useEffect,useRef,useState} from 'react';
import {Cloud,Download,Upload,FlaskConical,RefreshCw} from 'lucide-react';
import {GoogleStore,prepareGoogle,exportCSV,exportBackup,previewImport,TABLES} from './storage.js';
import {seed} from './seed';
import {PageTitle} from './common';
function download(text:string,name:string,mime:string){const url=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function pref(name:string){try{return localStorage.getItem('revisao.'+name)||''}catch{return ''}}
export function Setup({db,mode,save,service,connect,demo,logout,refresh}:any){
 const [clientId,setClient]=useState(()=>pref('clientId')),[apiKey,setKey]=useState(()=>pref('apiKey')),[appId,setApp]=useState(()=>pref('appId'));
 const [ready,setReady]=useState(false),[working,setWorking]=useState(false),[msg,setMsg]=useState(''),[table,setTable]=useState('CONTEUDOS'),[proposal,setProposal]=useState<any>(null);
 const pending=useRef<any>(null);
 useEffect(()=>{prepareGoogle().then(()=>setReady(true)).catch(e=>setMsg(e.message))},[]);
 useEffect(()=>setProposal(null),[db,mode]);
 const perform=async(fn:()=>Promise<void>)=>{setWorking(true);setMsg('');try{await fn()}catch(e){setMsg(e.message)}finally{setWorking(false)}};
 const authorize=()=>perform(async()=>{
   const config={clientId:clientId.trim(),apiKey:apiKey.trim(),appId:appId.trim(),spreadsheetId:pref('sheet')};
   const s=new GoogleStore(config);
   await s.authorize();pending.current=s;
   try{for(const [k,v] of Object.entries({clientId,apiKey,appId}))localStorage.setItem('revisao.'+k,v.trim())}catch{}
   if(s.spreadsheetId){const data=await s.load();connect(s,data)}else setMsg('Conta autorizada. Escolha sua planilha ou crie um modelo privado.');
 });
 const useSheet=(create:boolean)=>perform(async()=>{
   const s=pending.current;if(!s)throw Error('Autorize a conta primeiro.');
   if(!create&&!await s.pick())return;
   const data=create?await s.create(seed()):await s.load();
   try{localStorage.setItem('revisao.sheet',s.spreadsheetId)}catch{}
   connect(s,data);
 });
 return <><PageTitle title="Configurações" description="Conexão com a base oficial, exportação e recuperação."/>
 <section className="card formcard"><h2><Cloud size={21}/> Google Sheets</h2>{mode==='production'?<><p>Planilha privada conectada.</p><div className="actions"><a className="secondary" target="_blank" rel="noreferrer" href={'https://docs.google.com/spreadsheets/d/'+service.spreadsheetId+'/edit'}>Abrir planilha</a><button className="secondary" onClick={refresh}><RefreshCw size={16}/> Atualizar</button><button className="secondary" disabled={working} onClick={()=>void perform(async()=>{await service.authorize();await refresh()})}>Renovar autorização</button><button className="secondary" onClick={()=>{pending.current=null;logout()}}>Desconectar</button></div></>:<>
 <p>Configure um cliente de navegador no Google Cloud. Os campos abaixo são identificadores públicos.</p><div className="formgrid"><label>ID do cliente OAuth<input value={clientId} onChange={e=>setClient(e.target.value)}/></label><label>Chave de navegador restrita para Picker<input value={apiKey} onChange={e=>setKey(e.target.value)}/></label><label>Número do projeto Google Cloud<input value={appId} onChange={e=>setApp(e.target.value)}/></label></div><div className="actions"><button className="primary" disabled={!ready||working||!clientId.trim()} onClick={authorize}>Autorizar Google</button>{pending.current&&<><button className="secondary" disabled={working} onClick={()=>useSheet(false)}>Escolher planilha</button><button className="secondary" disabled={working} onClick={()=>{if(confirm('Criar uma nova planilha privada no seu Google Drive?'))void useSheet(true)}}>Criar planilha</button></>}</div></>}
 <p className="hint"><a href={import.meta.env.BASE_URL+'modelo-revisao-espacada.xlsx'} download>Baixar modelo das sete abas</a></p>
 {msg&&<p role="status" className="hint">{msg}</p>}</section>
 {mode!=='offline'&&<section className="card formcard"><h2><Download size={21}/> Backup</h2><div className="actions"><button className="primary" onClick={()=>download(exportBackup(db,mode),'revisao-espacada.json','application/json')}>Exportar JSON</button><select aria-label="Tabela para exportar" value={table} onChange={e=>setTable(e.target.value)}>{TABLES.map(t=><option key={t}>{t}</option>)}</select><button className="secondary" onClick={()=>download(exportCSV(table,db),table+'.csv','text/csv;charset=utf-8')}>Exportar CSV</button></div><label className="file-label"><Upload size={16}/> Analisar backup JSON<input type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';setProposal(null);if(file)void perform(async()=>setProposal(previewImport(await file.text(),db,mode)))}}/></label>{proposal&&<div className="banner"><span>Prévia: {typeof proposal.added==='object'?JSON.stringify(proposal.added):proposal.added} novos registros.</span><button disabled={working} onClick={()=>void perform(async()=>{await save(proposal.state);setProposal(null)})}>Confirmar importação</button></div>}{msg&&<p role="status">{msg}</p>}</section>}
 {mode!=='demo'&&<section className="card formcard"><h2><FlaskConical size={21}/> Demonstração</h2><p>Explore o aplicativo com dados fictícios em memória.</p><button className="secondary" onClick={()=>{if(mode!=='production'||confirm('Sair da planilha e abrir a demonstração?'))demo()}}>Abrir demonstração</button></section>}</>
}
