
import { cors, redis } from './_common.js';
const KEY = 'gorilla:margin:rules';
function genId(){ return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8) }
async function getState(){ const raw=await redis('GET',[KEY]); if(!raw) return { defaultPercent:45, rules:[] }; try{return JSON.parse(raw)}catch{return { defaultPercent:45, rules:[] }} }
async function setState(s){ return await redis('SET',[KEY, JSON.stringify(s)]) }
export default async function handler(req,res){
  cors(res);
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){ const s=await getState(); return res.status(200).json({ok:true, ...s}); }
    if(req.method==='PATCH'){ const body=typeof req.body==='object'?req.body:JSON.parse(req.body||'{}'); const s=await getState(); if(typeof body.defaultPercent==='number') s.defaultPercent=body.defaultPercent; await setState(s); return res.status(200).json({ok:true, ...s}); }
    if(req.method==='POST'){ const body=typeof req.body==='object'?req.body:JSON.parse(req.body||'{}'); const s=await getState(); const rule={ id:genId(), name:body.name||'Pravidlo', percent:Number(body.percent)||0, applies_to: body.applies_to||'parts' }; s.rules.unshift(rule); await setState(s); return res.status(200).json({ok:true, rule}); }
    if(req.method==='DELETE'){ const id=req.query?.id; const s=await getState(); s.rules = s.rules.filter(r=>r.id!==id); await setState(s); return res.status(200).json({ok:true, removed:id}); }
    return res.status(405).json({ok:false,message:'Method not allowed'});
  }catch(err){ return res.status(500).json({ok:false, message:'Margin error', error:String(err?.message||err)}) }
}
