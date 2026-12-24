import { Router } from 'express';
import { query } from '../config/db.js';
const router=Router();
router.get('/',async(_req,res,next)=>{try{res.json(await query('SELECT id,name,address,city,phone,latitude,longitude,verified FROM blood_banks ORDER BY city,name'));}catch(e){next(e);}});
export default router;
