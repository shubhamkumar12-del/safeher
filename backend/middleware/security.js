import jwt from 'jsonwebtoken';
export const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
export const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const publicUser=({_id,name,email,role,mustChange,createdAt})=>({_id,name,email,role,mustChange,createdAt});
export const auth=(store,secret)=>wrap(async(req,res,next)=>{let payload;try{payload=jwt.verify((req.headers.authorization||'').replace(/^Bearer /,''),secret,{algorithms:['HS256']})}catch{fail(401,'Please sign in again')}const [user]=await store.list('users',{_id:payload.sub});if(!user)fail(401,'Account unavailable');req.user=user;if(user.mustChange&&!['/password','/me'].includes(req.path))fail(403,'Change your temporary password first');next()});
export const admin=(req,res,next)=>req.user.role==='admin'?next():next(Object.assign(Error('Admin access required'),{status:403}));
export const errorHandler=(err,req,res,next)=>{const status=err.status|| (err.code===11000?409:err.name==='CastError'||err.name==='ValidationError'?400:500);res.status(status).json({message:status===500?'Unexpected server error':err.code===11000?'Email already registered':err.message});if(status===500)console.error(err)};
