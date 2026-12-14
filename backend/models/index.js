import mongoose from 'mongoose';
const {Schema}=mongoose; const owner={type:Schema.Types.ObjectId,ref:'User',required:true,index:true};
const options={timestamps:true};
export const User=mongoose.model('User',new Schema({name:{type:String,required:true},email:{type:String,unique:true,required:true},password:{type:String,required:true,select:false},role:{type:String,enum:['user','admin'],default:'user'},mustChange:{type:Boolean,default:false}},options));
export const Contact=mongoose.model('Contact',new Schema({owner,name:String,phone:String,relationship:String},options));
export const SOSAlert=mongoose.model('SOSAlert',new Schema({owner,latitude:Number,longitude:Number,status:{type:String,enum:['active','cancelled','resolved'],default:'active'}},options));
export const Incident=mongoose.model('Incident',new Schema({owner,category:String,description:String,latitude:Number,longitude:Number,status:{type:String,enum:['submitted','reviewing','closed'],default:'submitted'}},options));
