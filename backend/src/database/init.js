import 'dotenv/config';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
const {DB_HOST='localhost',DB_PORT='3306',DB_USER='root',DB_PASSWORD='',DB_NAME='blood_donor_platform'}=process.env;
if(!/^[a-zA-Z0-9_]+$/.test(DB_NAME)) throw new Error('DB_NAME may contain only letters, numbers and underscores.');
let conn;
try{
 conn=await mysql.createConnection({host:DB_HOST,port:Number(DB_PORT),user:DB_USER,password:DB_PASSWORD,multipleStatements:true});
 await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
 await conn.changeUser({database:DB_NAME});
 const schema=`
 CREATE TABLE IF NOT EXISTS users(
  id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(190) NOT NULL UNIQUE,password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','donor','requester','blood_bank','hospital') NOT NULL DEFAULT 'donor',
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NULL,phone VARCHAR(25),city VARCHAR(100),
  latitude DECIMAL(10,7),longitude DECIMAL(10,7),created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS donor_profiles(
  user_id INT PRIMARY KEY,available BOOLEAN NOT NULL DEFAULT FALSE,share_location BOOLEAN NOT NULL DEFAULT FALSE,last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_donor_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS blood_banks(
  id INT AUTO_INCREMENT PRIMARY KEY,owner_user_id INT NULL,name VARCHAR(150) NOT NULL,address VARCHAR(255) NOT NULL,city VARCHAR(100) NOT NULL,
  phone VARCHAR(25),latitude DECIMAL(10,7),longitude DECIMAL(10,7),verified BOOLEAN DEFAULT FALSE,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS blood_inventory(
  id INT AUTO_INCREMENT PRIMARY KEY,blood_bank_id INT NOT NULL,blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_available INT NOT NULL DEFAULT 0,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bank_group(blood_bank_id,blood_group),FOREIGN KEY(blood_bank_id) REFERENCES blood_banks(id) ON DELETE CASCADE
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS blood_requests(
  id INT AUTO_INCREMENT PRIMARY KEY,requester_id INT NOT NULL,blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_needed INT NOT NULL,hospital_name VARCHAR(150) NOT NULL,city VARCHAR(100) NOT NULL,latitude DECIMAL(10,7),longitude DECIMAL(10,7),
  urgency ENUM('normal','urgent','emergency') NOT NULL DEFAULT 'normal',status ENUM('open','contacting','fulfilled','cancelled') NOT NULL DEFAULT 'open',
  needed_by DATETIME NULL,contact_phone VARCHAR(25) NOT NULL,notes TEXT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(requester_id) REFERENCES users(id),INDEX idx_request_search(blood_group,city,status,urgency)
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS blood_camps(
  id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(150) NOT NULL,address VARCHAR(255) NOT NULL,city VARCHAR(100) NOT NULL,camp_date DATE NOT NULL,
  start_time TIME,end_time TIME,organizer VARCHAR(150),latitude DECIMAL(10,7),longitude DECIMAL(10,7),contact_phone VARCHAR(25),
  created_by INT,FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL,INDEX idx_camp_date(camp_date,city)
 ) ENGINE=InnoDB;
 CREATE TABLE IF NOT EXISTS audit_logs(
  id BIGINT AUTO_INCREMENT PRIMARY KEY,user_id INT,action VARCHAR(30) NOT NULL,entity_type VARCHAR(50) NOT NULL,entity_id INT,details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
 ) ENGINE=InnoDB;`;
 await conn.query(schema);
 const [admins]=await conn.execute('SELECT id FROM users WHERE email=?',['admin@bloodplatform.local']);
 if(!admins.length){
  const hash=await bcrypt.hash('ChangeMe123!',12);
  await conn.execute("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'admin')",['Platform Administrator','admin@bloodplatform.local',hash]);
 }
 const [banks]=await conn.execute('SELECT id FROM blood_banks LIMIT 1');
 if(!banks.length){
  const [r]=await conn.execute('INSERT INTO blood_banks(name,address,city,phone,latitude,longitude,verified) VALUES(?,?,?,?,?,?,?)',
   ['Demo Community Blood Bank','1 Main Road','Sathyamangalam','0000000000',11.5053,77.2380,0]);
  for(const group of ['A+','A-','B+','B-','AB+','AB-','O+','O-'])
   await conn.execute('INSERT IGNORE INTO blood_inventory(blood_bank_id,blood_group,units_available) VALUES(?,?,?)',[r.insertId,group,0]);
 }
 console.log(`Database "${DB_NAME}" and tables are ready.`);
 console.log('Demo administrator: admin@bloodplatform.local / ChangeMe123! (change immediately after first login).');
 console.log('Demo inventory is zero and the sample blood bank is unverified. Replace with verified operational data.');
}catch(e){
 console.error('Database initialization failed. Check MySQL service, host, port, username, password and permissions.');
 console.error(e.message);process.exitCode=1;
}finally{if(conn)await conn.end();}
