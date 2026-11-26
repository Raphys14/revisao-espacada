import React from 'react';
import {BookOpenCheck, Activity, HeartPulse, Wind, Brain, Microscope, Layers3, Droplets, Crosshair} from 'lucide-react';
export const fmt=(d:string)=> d?.match(/^\d{4}-\d{2}-\d{2}/)?d.slice(0,10).split('-').reverse().join('/'):'—';
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
export const shift=(date:string,n:number)=>new Date(Date.parse(date+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
export const timeLabel=(n:number)=>!n?'0 h':(n>=60?Math.floor(n/60)+' h ':'')+(n%60?n%60+' min':'');
export const number=(n:number)=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);
export const areaIcon=(area='')=>{const t=area.toLocaleLowerCase();return t.includes('respir')?Wind:t.includes('card')?HeartPulse:t.includes('infect')?Microscope:t.includes('neuro')?Brain:t.includes('renal')?Droplets:t.includes('transver')?Crosshair:Layers3};
export function Badge({children,kind=''}:any){return <span className={'badge '+kind}>{children}</span>}
export function Empty({children}:any){return <p className="empty"><BookOpenCheck size={22}/>{children}</p>}
export function PageTitle({title,description,action}:any){return <header className="page-title"><div><h1>{title}</h1><p>{description}</p></div>{action}</header>}
export const iconSize=18;
export function PulseArt(){return <svg className="pulse-art" viewBox="0 0 370 200" aria-hidden="true"><defs><pattern id="dot" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#a1d5b9" opacity=".25"/></pattern><linearGradient id="wave"><stop stopColor="#9ee2c9" stopOpacity=".1"/><stop offset=".45" stopColor="#b6f4d6"/><stop offset="1" stopColor="#90dbbf" stopOpacity=".3"/></linearGradient></defs><rect width="370" height="200" fill="url(#dot)"/><g fill="none" stroke="#a7e3ca">{Array.from({length:8},(_,i)=><ellipse key={i} cx="227" cy="103" rx={29+i*11} ry={22+i*7.5} transform="rotate(-28 227 103)" strokeOpacity={.14+i*.023} strokeWidth="1"/>)}</g><path d="M20 119 H130 Q137 119 141 115 L149 107 155 121 162 113 171 133 185 64 199 150 211 104 221 117 H244 L256 111 265 118 H354" stroke="url(#wave)" fill="none" strokeWidth="2.5" strokeLinejoin="round"/><g fill="#caf5de"><circle cx="185" cy="64" r="3.5"/><circle cx="256" cy="111" r="3"/><circle cx="289" cy="48" r="2.3"/></g></svg>}
export function TableId({item,go}:any){const Icon=areaIcon(item.area);return <button className="item-row" onClick={()=>go('conhecimentos',item.id)}><span className={'iconbox tint'+(item.prioridade==='P1'?1:item.prioridade==='P2'?2:3)}><Icon size={20}/></span><span className="row-copy"><b>{item.nome}</b><small>{item.area || 'Unidade'} · {item.justificativa}</small></span><Badge kind={'p'+item.prioridade}>{item.prioridade}</Badge></button>}
export async function copyText(s:string){if(navigator.clipboard)await navigator.clipboard.writeText(s);else throw Error('A cópia exige HTTPS ou localhost. Selecione e copie o texto.')}
export const blankDB=()=>Object.fromEntries(['CONTEUDOS','SESSOES','REGISTROS','OBJETIVOS','ERROS','CONFIGURACOES','AUDITORIA'].map(t=>[t,[]])) as any;
