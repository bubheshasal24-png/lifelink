import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
const router=Router();
router.get('/',authenticate,async(req,res,next)=>{
 try{
  const {blood_group,lat,lng,radius=50}=req.query;
  let sql=`SELECT u.id,u.name,u.blood_group,u.phone,u.latitude,u.longitude,u.city,d.available,d.last_updated,
  CASE WHEN ? IS NOT NULL AND ? IS NOT NULL AND u.latitude IS NOT NULL AND u.longitude IS NOT NULL
  THEN (6371*ACOS(LEAST(1,COS(RADIANS(?))*COS(RADIANS(u.latitude))*COS(RADIANS(u.longitude)-RADIANS(?))+SIN(RADIANS(?))*SIN(RADIANS(u.latitude))))) ELSE NULL END AS distance_km
  FROM users u JOIN donor_profiles d ON d.user_id=u.id WHERE u.role='donor' AND d.share_location=1`;
  const params=[lat??null,lng??null,lat??0,lng??0,lat??0];
  if(blood_group){sql+=' AND u.blood_group=?';params.push(blood_group);}
  sql+=' HAVING distance_km IS NULL OR distance_km<=? ORDER BY distance_km IS NULL,distance_km';params.push(Number(radius));
  const rows=await query(sql,params);res.json(rows);
 }catch(e){next(e);}
});
router.put('/availability',authenticate,allow('donor'),async(req,res,next)=>{
 try{
  const available=Boolean(req.body.available), share= req.body.share_location===undefined?true:Boolean(req.body.share_location);
  await query('INSERT INTO donor_profiles(user_id,available,share_location) VALUES(?,?,?) ON DUPLICATE KEY UPDATE available=VALUES(available),share_location=VALUES(share_location),last_updated=NOW()',[req.user.id,available,share]);
  res.json({message:'Donor preferences updated.'});
 }catch(e){next(e);}
});
router.put('/location',authenticate,allow('donor'),async(req,res,next)=>{
 try{
  const {latitude,longitude,city}=req.body;
  if(!Number.isFinite(Number(latitude))||!Number.isFinite(Number(longitude))) return res.status(400).json({message:'Valid coordinates are required.'});
  await query('UPDATE users SET latitude=?,longitude=?,city=? WHERE id=?',[latitude,longitude,city||null,req.user.id]);
  res.json({message:'Location updated.'});
 }catch(e){next(e);}
});
export default router;
