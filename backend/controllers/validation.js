import {fail} from '../middleware/security.js';
export function str(v,label,min=1,max=200){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)fail(400,`${label} must contain ${min}–${max} characters`);return v.trim()}
export function email(v){const e=str(v,'Email',3,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))fail(400,'Invalid email');return e}
export function password(v){if(typeof v!=='string'||v.length<8||Buffer.byteLength(v)>72)fail(400,'Password must be 8–72 bytes');return v}
export function coords(b,required=false){if(!required&&b.latitude==null&&b.longitude==null)return {};if(typeof b.latitude!=='number'||typeof b.longitude!=='number'||!Number.isFinite(b.latitude)||!Number.isFinite(b.longitude)||Math.abs(b.latitude)>90||Math.abs(b.longitude)>180)fail(400,'Valid coordinates required');return {latitude:b.latitude,longitude:b.longitude}}
export function choice(v,values){if(!values.includes(v))fail(400,'Invalid selection');return v}
export function contact(b){const phone=str(b.phone,'Phone',7,25);if(!/^\+?[\d ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<7)fail(400,'Invalid phone');return {name:str(b.name,'Name',2,80),phone,relationship:str(b.relationship,'Relationship',1,80)}}
