import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
const router=Router();
router.get('/',async(_req,res,next)=>{try{res.json(await query('SELECT * FROM blood_camps WHERE camp_date>=CURDATE() ORDER BY camp_date, start_time'));}catch(e){next(e);}});
router.post('/',authenticate,allow('blood_bank','hospital','admin'),async(req,res,next)=>{
 try{
  const {name,address,city,camp_date,start_time,end_time,organizer,latitude,longitude,contact_phone}=req.body;
  if(!name||!address||!city||!camp_date)return res.status(400).json({message:'Name, address, city and date are required.'});
  const r=await query(`INSERT INTO blood_camps(name,address,city,camp_date,start_time,end_time,organizer,latitude,longitude,contact_phone,created_by)
   VALUES(?,?,?,?,?,?,?,?,?,?,?)`,[name,address,city,camp_date,start_time||null,end_time||null,organizer||null,latitude||null,longitude||null,contact_phone||null,req.user.id]);
  res.status(201).json({id:r.insertId,message:'Camp created.'});
 }catch(e){next(e);}
});
export default router;
