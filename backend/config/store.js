import mongoose from 'mongoose';
import {dirname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {User,Contact,SOSAlert,Incident} from '../models/index.js';
const models={users:User,contacts:Contact,sos:SOSAlert,incidents:Incident};
export async function makeStore(mode,uri,file='data/demo.json'){
 if(mode==='mongo'){
  await mongoose.connect(uri); await User.init();
  return {async list(k,q={}){return models[k].find(q).select(k==='users'?'+password':'').sort({createdAt:-1}).lean()},async create(k,v){return (await models[k].create(v)).toObject()},async update(k,q,v){return models[k].findOneAndUpdate(q,v,{new:true,runValidators:true}).lean()},async remove(k,q){return models[k].findOneAndDelete(q).lean()}};
 }
 if(mode!=='demo')throw Error('Invalid STORAGE');
 let db={users:[],contacts:[],sos:[],incidents:[]}; if(file){try{db=JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}}
 let queue=Promise.resolve(); const matches=(r,q)=>Object.entries(q).every(([k,v])=>String(r[k])===String(v));
 const mutate=fn=>{const p=queue.then(async()=>{const result=fn();if(file){await mkdir(dirname(file),{recursive:true});await writeFile(file+'.tmp',JSON.stringify(db,null,2),{mode:0o600});await rename(file+'.tmp',file)}return result});queue=p.catch(()=>{});return p};
 return {async list(k,q={}){return db[k].filter(r=>matches(r,q)).slice().reverse().map(r=>({...r}))},create(k,v){return mutate(()=>{if(k==='users'&&db.users.some(r=>r.email===v.email)){const e=Error('Email already registered');e.status=409;throw e}const r={...v,_id:randomBytes(12).toString('hex'),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};db[k].push(r);return {...r}})},update(k,q,v){return mutate(()=>{const r=db[k].find(r=>matches(r,q));if(!r)return null;Object.assign(r,v,{updatedAt:new Date().toISOString()});return {...r}})},remove(k,q){return mutate(()=>{const i=db[k].findIndex(r=>matches(r,q));return i<0?null:db[k].splice(i,1)[0]})}};
}
