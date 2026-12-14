import express from 'express';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';import rateLimit from 'express-rate-limit';
import {wrap,fail,auth,admin,publicUser} from '../middleware/security.js';import {str,email,password,coords,choice,contact} from '../controllers/validation.js';
export const categories=['Harassment','Stalking','Unsafe location','Domestic violence','Other'];
export function api(store,secret){const r=express.Router();const limit=(max)=>rateLimit({windowMs:15*60*1000,limit:max,standardHeaders:true,legacyHeaders:false,message:{message:'Too many requests. Try again later.'}});const loginLimit=limit(30),sosLimit=limit(20);const token=u=>jwt.sign({sub:String(u._id)},secret,{algorithm:'HS256',expiresIn:'8h'});const send=(res,u,status=200)=>res.status(status).json({token:token(u),user:publicUser(u)});
 r.post('/register',loginLimit,wrap(async(req,res)=>{const b=req.body;const e=email(b.email);if((await store.list('users',{email:e})).length)fail(409,'Email already registered');const u=await store.create('users',{name:str(b.name,'Name',2,80),email:e,password:await bcrypt.hash(password(b.password),12),role:'user',mustChange:false});send(res,u,201)}));
 r.post('/login',loginLimit,wrap(async(req,res)=>{const [u]=await store.list('users',{email:email(req.body.email)});if(!u||typeof req.body.password!=='string'||!await bcrypt.compare(req.body.password,u.password))fail(401,'Invalid email or password');send(res,u)}));
 r.use(auth(store,secret));r.get('/me',(req,res)=>res.json(publicUser(req.user)));
 r.post('/password',loginLimit,wrap(async(req,res)=>{if(typeof req.body.current!=='string'||!await bcrypt.compare(req.body.current,req.user.password))fail(400,'Incorrect current password');const p=password(req.body.password);if(await bcrypt.compare(p,req.user.password))fail(400,'Choose a different password');const u=await store.update('users',{_id:req.user._id},{password:await bcrypt.hash(p,12),mustChange:false});send(res,u)}));
 const own=req=>({owner:req.user._id});const byId=req=>{if(!/^[a-f0-9]{24}$/.test(req.params.id))fail(400,'Invalid ID');return {...own(req),_id:req.params.id}};const found=v=>{if(!v)fail(404,'Record not found');return v};
 for(const k of ['contacts','sos','incidents'])r.get('/'+k,wrap(async(req,res)=>res.json(await store.list(k,own(req)))));
 r.post('/contacts',wrap(async(req,res)=>res.status(201).json(await store.create('contacts',{...contact(req.body),...own(req)}))));
 r.put('/contacts/:id',wrap(async(req,res)=>res.json(found(await store.update('contacts',byId(req),contact(req.body))))));
 r.delete('/contacts/:id',wrap(async(req,res)=>{found(await store.remove('contacts',byId(req)));res.status(204).end()}));
 r.post('/sos',sosLimit,wrap(async(req,res)=>res.status(201).json(await store.create('sos',{...own(req),...coords(req.body,true),status:'active'}))));
 r.patch('/sos/:id',wrap(async(req,res)=>res.json(found(await store.update('sos',{...byId(req),status:'active'},{status:choice(req.body.status,['cancelled','resolved'])})))));
 r.post('/incidents',wrap(async(req,res)=>res.status(201).json(await store.create('incidents',{...own(req),category:choice(req.body.category,categories),description:str(req.body.description,'Description',10,2000),...coords(req.body),status:'submitted'}))));
 r.get('/admin/users',admin,wrap(async(req,res)=>res.json((await store.list('users')).map(publicUser))));
 r.get('/admin/incidents',admin,wrap(async(req,res)=>res.json(await store.list('incidents'))));
 r.patch('/admin/incidents/:id',admin,wrap(async(req,res)=>{byId(req);res.json(found(await store.update('incidents',{_id:req.params.id},{status:choice(req.body.status,['submitted','reviewing','closed'])})))}));return r;}
