import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
const router=Router();
router.get('/',authenticate,async(req,res,next)=>{
 try{
  const rows=await query(`SELECT r.*,u.name AS requester_name FROM blood_requests r JOIN users u ON u.id=r.requester_id
   WHERE (?='admin' OR r.requester_id=? OR r.status IN ('open','contacting')) ORDER BY r.urgency='emergency' DESC,r.created_at DESC`,
   [req.user.role,req.user.id]);res.json(rows);
 }catch(e){next(e);}
});
router.post('/',authenticate,allow('requester','hospital','admin'),async(req,res,next)=>{
 try{
  const {blood_group,units_needed,hospital_name,city,latitude,longitude,urgency='normal',needed_by,contact_phone,notes}=req.body;
  if(!['A+','A-','B+','B-','AB+','AB-','O+','O-'].includes(blood_group)||!Number.isInteger(Number(units_needed))||Number(units_needed)<1||Number(units_needed)>50)
   return res.status(400).json({message:'Choose a valid blood group and a quantity from 1 to 50 units.'});
  if(!hospital_name||!city||!contact_phone) return res.status(400).json({message:'Hospital/organization, city and contact number are required.'});
  const result=await query(`INSERT INTO blood_requests(requester_id,blood_group,units_needed,hospital_name,city,latitude,longitude,urgency,needed_by,contact_phone,notes)
   VALUES(?,?,?,?,?,?,?,?,?,?,?)`,[req.user.id,blood_group,units_needed,hospital_name,city,latitude||null,longitude||null,urgency,needed_by||null,contact_phone,notes||null]);
  res.status(201).json({id:result.insertId,message:'Request submitted. A blood bank or hospital must verify the request.'});
 }catch(e){next(e);}
});
router.patch('/:id/status',authenticate,allow('admin','blood_bank','hospital'),async(req,res,next)=>{
 try{
  const {status}=req.body;
  if(!['open','contacting','fulfilled','cancelled'].includes(status))return res.status(400).json({message:'Invalid status.'});
  await query('UPDATE blood_requests SET status=? WHERE id=?',[status,req.params.id]);
  res.json({message:'Request status updated.'});
 }catch(e){next(e);}
});
export default router;
