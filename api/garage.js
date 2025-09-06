
import { cors, redis } from './_common.js';
const KEY = 'gorilla:garage:list';
async function getList(){ const raw=await redis('GET',[KEY]); if(!raw) return []; try{return JSON.parse(raw)}catch{return []} }
async function setList(list){ return await redis('SET',[KEY, JSON.stringify(list)]) }
export default async function handler(req,res){
  cors(res);
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){ const list=await getList(); return res.status(200).json({ok:true, list}); }
    if(req.method==='POST'){ const body=typeof req.body==='object'?req.body:JSON.parse(req.body||'{}'); const entry={ vin:body.vin, make:body.make, model:body.model, year:body.year, engine:body.engine, fuel:body.fuel, techDue:body.techDue, savedAt:new Date().toISOString() }; if(!entry.vin) return res.status(400).json({ok:false,message:'vin required'}); const list=await getList(); const i=list.findIndex(x=>x.vin===entry.vin); if(i>=0) list[i]=entry; else list.unshift(entry); await setList(list); return res.status(200).json({ok:true, entry}); }
    if(req.method==='DELETE'){ const vin=req.query?.vin; if(!vin) return res.status(400).json({ok:false,message:'vin required'}); const list=await getList(); const filtered=list.filter(x=>x.vin!==vin); await setList(filtered); return res.status(200).json({ok:true, removed:vin}); }
    return res.status(405).json({ok:false,message:'Method not allowed'});
  }catch(err){ return res.status(500).json({ok:false, message:'Garage error', error:String(err?.message||err)}) }
}
