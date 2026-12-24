import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
const router=Router();
router.get('/',async(_req,res,next)=>{
 try{res.json(await query(`SELECT i.id,i.blood_bank_id,i.blood_group,i.units_available,i.updated_at,b.name AS blood_bank_name,b.city,b.latitude,b.longitude
 FROM blood_inventory i JOIN blood_banks b ON b.id=i.blood_bank_id ORDER BY b.city,i.blood_group`));}catch(e){next(e);}
});
router.put('/:id',authenticate,allow('blood_bank','admin'),async(req,res,next)=>{
 try{
  const units=Number(req.body.units_available);
  if(!Number.isInteger(units)||units<0||units>10000)return res.status(400).json({message:'Available units must be a whole number between 0 and 10,000.'});
  const owned=await query('SELECT id FROM blood_banks WHERE id=? AND (?="admin" OR owner_user_id=?)',[req.body.blood_bank_id,req.user.role,req.user.id]);
  if(!owned.length)return res.status(403).json({message:'You can edit only your own blood bank inventory.'});
  const before=await query('SELECT units_available FROM blood_inventory WHERE id=?',[req.params.id]);
  if(!before.length)return res.status(404).json({message:'Inventory record not found.'});
  await query('UPDATE blood_inventory SET units_available=? WHERE id=?',[units,req.params.id]);
  await query('INSERT INTO audit_logs(user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)',[req.user.id,'UPDATE','inventory',req.params.id,`Units changed from ${before[0].units_available} to ${units}`]);
  res.json({message:'Inventory updated.'});
 }catch(e){next(e);}
});
export default router;
