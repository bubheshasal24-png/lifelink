import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../config/db.js';
import { validate } from '../middleware/validate.js';
const router = Router();
const registration = z.object({
  name: z.string().min(2).max(100), email: z.string().email(), password: z.string().min(8),
  role: z.enum(['donor','requester','blood_bank','hospital']).default('donor'),
  blood_group: z.enum(['A+','A-','B+','B-','AB+','AB-','O+','O-']).optional(),
  phone: z.string().max(25).optional()
});
router.post('/register', validate(registration), async (req,res,next) => {
  try {
    const {name,email,password,role,blood_group,phone} = req.body;
    const exists = await query('SELECT id FROM users WHERE email=?',[email]);
    if (exists.length) return res.status(409).json({message:'An account with this email already exists.'});
    const hash = await bcrypt.hash(password,12);
    const result = await query('INSERT INTO users(name,email,password_hash,role,blood_group,phone) VALUES(?,?,?,?,?,?)',
      [name,email,hash,role,blood_group || null,phone || null]);
    if (role === 'blood_bank') {
      const bank = await query('INSERT INTO blood_banks(owner_user_id,name,address,city,phone,verified) VALUES(?,?,?,?,?,0)',
        [result.insertId, name, 'Update address after registration', 'Update city after registration', phone || null]);
      for (const group of ['A+','A-','B+','B-','AB+','AB-','O+','O-'])
        await query('INSERT INTO blood_inventory(blood_bank_id,blood_group,units_available) VALUES(?,?,0)', [bank.insertId, group]);
    }
    res.status(201).json({message:'Account created. You can now sign in.',id:result.insertId});
  } catch(e){next(e);}
});
router.post('/login', async (req,res,next) => {
  try {
    const {email,password} = req.body || {};
    if (!email || !password) return res.status(400).json({message:'Email and password are required.'});
    const rows = await query('SELECT id,name,email,password_hash,role,blood_group,phone FROM users WHERE email=?',[email]);
    if (!rows.length || !(await bcrypt.compare(password,rows[0].password_hash)))
      return res.status(401).json({message:'Incorrect email or password.'});
    const u=rows[0], token=jwt.sign({id:u.id,role:u.role,name:u.name,email:u.email},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'8h'});
    res.json({token,user:{id:u.id,name:u.name,email:u.email,role:u.role,blood_group:u.blood_group,phone:u.phone}});
  } catch(e){next(e);}
});
export default router;
