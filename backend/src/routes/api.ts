import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../config/db";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { toProfile } from "../utils/profile";
import { createMonitor, deleteMonitor, getMonitor, listMonitors, updateMonitor } from "../services/monitorService";
import { runCheck } from "../services/checkService";

const router=Router();
const asyncRoute=(fn:(req:any,res:Response)=>Promise<any>)=>(req:Request,res:Response,next:any)=>Promise.resolve(fn(req as AuthRequest,res)).catch(next);
const userId=(req:AuthRequest)=>req.userId!;
const tokenFor=(id:string)=>jwt.sign({},process.env.JWT_SECRET!,{subject:id,expiresIn:"7d"});
const profileSelect="id,name,email,organization,role,timezone,plan";
const registerSchema=z.object({name:z.string().trim().min(2).max(120),email:z.string().email().max(255),password:z.string().min(8).max(100),organization:z.string().max(160).optional()});

router.post("/auth/register",asyncRoute(async(req,res)=>{
  const parsed=registerSchema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({message:parsed.error.issues[0].message});
  const p=parsed.data;
  const exists=await pool.query("SELECT id FROM users WHERE email=LOWER($1)",[p.email]);
  if(exists.rowCount) return res.status(409).json({message:"An account with this email already exists."});
  const hash=await bcrypt.hash(p.password,12);
  const r=await pool.query(
    `INSERT INTO users(name,email,password_hash,organization) VALUES($1,LOWER($2),$3,$4) RETURNING ${profileSelect}`,
    [p.name,p.email,hash,p.organization?.trim()||"Personal Workspace"]
  );
  return res.status(201).json({token:tokenFor(r.rows[0].id),user:toProfile(r.rows[0])});
}));
router.post("/auth/login",asyncRoute(async(req,res)=>{
  const email=String(req.body.email||"").toLowerCase(), password=String(req.body.password||"");
  const r=await pool.query("SELECT * FROM users WHERE email=$1",[email]);
  if(!r.rowCount || !(await bcrypt.compare(password,r.rows[0].password_hash))) return res.status(401).json({message:"Email or password is incorrect."});
  return res.json({token:tokenFor(r.rows[0].id),user:toProfile(r.rows[0])});
}));
router.post("/auth/forgot-password",asyncRoute(async(req,res)=>{
  // No mail provider is configured. Avoid account enumeration and do not claim an email was sent.
  return res.json({message:"If an account exists for that email, password reset instructions can be requested by the workspace administrator."});
}));

router.get("/status-pages/public/:slug",asyncRoute(async(req,res)=>{
  const r=await pool.query(
    `SELECT id,user_id,slug,title,description,custom_domain AS "customDomain",
     is_public AS "isPublic",show_latency AS "showLatency",
     show_incident_history AS "showIncidentHistory",monitor_ids AS "monitorIds",
     updated_at AS "updatedAt"
     FROM status_pages WHERE slug=$1 AND is_public=TRUE`,[req.params.slug]);
  if(!r.rowCount) return res.status(404).json({message:"Status page not found."});
  const page=r.rows[0];
  const monitorList=[];
  for(const id of page.monitorIds || []) {
    const m=await getMonitor(page.user_id,id);
    if(m) monitorList.push(m);
  }
  const ids=monitorList.map((m:any)=>m.id);
  let publicIncidents:any[]=[];
  if(ids.length) {
    const incidents=await pool.query(
      `SELECT i.*,m.name AS monitor_name,m.url AS monitor_url
       FROM incidents i JOIN monitors m ON m.id=i.monitor_id
       WHERE i.monitor_id=ANY($1::uuid[]) AND i.status <> 'resolved'
       ORDER BY i.started_at DESC`,[ids]);
    for(const incident of incidents.rows) publicIncidents.push(await incidentDto(incident));
  }
  const {user_id,...publicPage}=page;
  return res.json({...publicPage,monitors:monitorList,incidents:publicIncidents});
}));

router.use(requireAuth);

router.get("/auth/me",asyncRoute(async(req,res)=>{
  const r=await pool.query(`SELECT ${profileSelect} FROM users WHERE id=$1`,[userId(req)]);
  if(!r.rowCount) return res.status(404).json({message:"User not found."});
  return res.json(toProfile(r.rows[0]));
}));
router.patch("/auth/me",asyncRoute(async(req,res)=>{
  const allowed=["name","organization","timezone","role"];
  const fields=allowed.filter(k=>typeof req.body[k]==="string");
  if(!fields.length) {
    const r=await pool.query(`SELECT ${profileSelect} FROM users WHERE id=$1`,[userId(req)]);
    return res.json(toProfile(r.rows[0]));
  }
  const vals=fields.map(k=>req.body[k]);
  const set=fields.map((k,i)=>`${k}=$${i+1}`).join(",");
  const r=await pool.query(`UPDATE users SET ${set} WHERE id=$${fields.length+1} RETURNING ${profileSelect}`,[...vals,userId(req)]);
  return res.json(toProfile(r.rows[0]));
}));
router.post("/auth/change-password",asyncRoute(async(req,res)=>{
  const current=String(req.body.currentPassword||""), next=String(req.body.newPassword||"");
  if(next.length<8) return res.status(400).json({message:"New password must contain at least 8 characters."});
  const r=await pool.query("SELECT password_hash FROM users WHERE id=$1",[userId(req)]);
  if(!r.rowCount || !(await bcrypt.compare(current,r.rows[0].password_hash))) return res.status(400).json({message:"Current password is incorrect."});
  await pool.query("UPDATE users SET password_hash=$1 WHERE id=$2",[await bcrypt.hash(next,12),userId(req)]);
  return res.json({message:"Password updated."});
}));

// Monitors — response shape intentionally matches the existing frontend TypeScript model.
router.get("/monitors",asyncRoute(async(req,res)=>res.json(await listMonitors(userId(req)))));
router.post("/monitors",asyncRoute(async(req,res)=>{
  const {name,url}=req.body;
  if(typeof name!=="string"||name.trim().length<2||typeof url!=="string") return res.status(400).json({message:"Monitor name and URL are required."});
  const m=await createMonitor(userId(req),req.body);
  if(m) {
    await runCheck(userId(req),m.id);
    return res.status(201).json(await getMonitor(userId(req),m.id));
  }
  return res.status(201).json(m);
}));
router.get("/monitors/:id",asyncRoute(async(req,res)=>{
  const m=await getMonitor(userId(req),req.params.id);
  return m?res.json(m):res.status(404).json({message:"Monitor not found."});
}));
router.patch("/monitors/:id",asyncRoute(async(req,res)=>{
  const m=await updateMonitor(userId(req),req.params.id,req.body);
  return m?res.json(m):res.status(404).json({message:"Monitor not found."});
}));
router.put("/monitors/:id",asyncRoute(async(req,res)=>{
  const m=await updateMonitor(userId(req),req.params.id,req.body);
  return m?res.json(m):res.status(404).json({message:"Monitor not found."});
}));
router.delete("/monitors/:id",asyncRoute(async(req,res)=>{
  const ok=await deleteMonitor(userId(req),req.params.id);
  return ok?res.json({message:"Monitor deleted."}):res.status(404).json({message:"Monitor not found."});
}));
router.post("/monitors/:id/pause",asyncRoute(async(req,res)=>{
  const m=await updateMonitor(userId(req),req.params.id,{isPaused:true});
  return m?res.json(m):res.status(404).json({message:"Monitor not found."});
}));
router.post("/monitors/:id/resume",asyncRoute(async(req,res)=>{
  const m=await updateMonitor(userId(req),req.params.id,{isPaused:false});
  return m?res.json(m):res.status(404).json({message:"Monitor not found."});
}));
router.post("/monitors/:id/check",asyncRoute(async(req,res)=>{
  const result=await runCheck(userId(req),req.params.id);
  return res.json(result);
}));
router.get("/monitors/:id/results",asyncRoute(async(req,res)=>{
  const m=await getMonitor(userId(req),req.params.id);
  if(!m) return res.status(404).json({message:"Monitor not found."});
  const r=await pool.query("SELECT id,monitor_id AS \"monitorId\",status, status_code AS \"statusCode\",response_time_ms AS \"responseTimeMs\",region,checked_at AS \"checkedAt\",error_message AS \"errorMessage\" FROM check_results WHERE monitor_id=$1 ORDER BY checked_at DESC LIMIT 100",[req.params.id]);
  return res.json(r.rows);
}));

// Incidents and activity feed.
router.get("/incidents",asyncRoute(async(req,res)=>{
  const r=await pool.query(
    `SELECT i.*,m.name AS monitor_name,m.url AS monitor_url
     FROM incidents i JOIN monitors m ON m.id=i.monitor_id
     WHERE i.user_id=$1 ORDER BY i.started_at DESC`,[userId(req)]);
  const out=[];
  for(const i of r.rows) out.push(await incidentDto(i));
  return res.json(out);
}));
router.get("/incidents/:id",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT i.*,m.name AS monitor_name,m.url AS monitor_url FROM incidents i JOIN monitors m ON m.id=i.monitor_id WHERE i.id=$1 AND i.user_id=$2",[req.params.id,userId(req)]);
  if(!r.rowCount) return res.status(404).json({message:"Incident not found."});
  return res.json(await incidentDto(r.rows[0]));
}));
router.post("/incidents/:id/resolve",asyncRoute(async(req,res)=>{
  const r=await pool.query("UPDATE incidents SET status='resolved',resolved_at=COALESCE(resolved_at,NOW()) WHERE id=$1 AND user_id=$2 RETURNING *",[req.params.id,userId(req)]);
  if(!r.rowCount) return res.status(404).json({message:"Incident not found."});
  await pool.query("INSERT INTO incident_timeline(incident_id,type,title,description) VALUES($1,'resolved','Incident manually resolved','Resolved from the DevPulse dashboard.')",[req.params.id]);
  return res.json({message:"Incident resolved."});
}));
router.get("/activity",asyncRoute(async(req,res)=>{
  const r=await pool.query(
    `SELECT i.id,i.status,i.started_at,i.resolved_at,m.name AS monitor_name,m.url AS monitor_url,i.error_summary
     FROM incidents i JOIN monitors m ON m.id=i.monitor_id WHERE i.user_id=$1 ORDER BY i.started_at DESC LIMIT 30`,[userId(req)]);
  const events:any[]=[];
  for(const x of r.rows) {
    events.push({id:`${x.id}-opened`,type:"incident_opened",title:"Incident opened",description:x.error_summary,timestamp:x.started_at,monitorName:x.monitor_name});
    if(x.resolved_at) events.push({id:`${x.id}-resolved`,type:"incident_resolved",title:"Incident resolved",description:`${x.monitor_name} recovered.`,timestamp:x.resolved_at,monitorName:x.monitor_name});
  }
  const m=await pool.query("SELECT id,name,created_at,is_paused FROM monitors WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20",[userId(req)]);
  for(const x of m.rows) events.push({id:`${x.id}-created`,type:"monitor_created",title:"Monitor created",description:`${x.name} was added.`,timestamp:x.created_at,monitorName:x.name});
  return res.json(events.sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp)).slice(0,30));
}));

// Analytics shape matches AnalyticsSummary. All values are calculated from real stored checks.
router.get("/analytics/summary",asyncRoute(async(req,res)=>{
  const range=String(req.query.range||"7d");
  const hours=range==="24h"?24:range==="30d"?720:168;
  const q=await pool.query(
    `SELECT cr.status,cr.status_code,cr.response_time_ms,cr.checked_at
     FROM check_results cr JOIN monitors m ON m.id=cr.monitor_id
     WHERE m.user_id=$1 AND cr.checked_at >= NOW()-($2::text || ' hours')::interval ORDER BY cr.checked_at ASC`,
    [userId(req),hours]);
  const rows=q.rows;
  const total=rows.length, failed=rows.filter((x:any)=>x.status==="down").length;
  const times=rows.map((x:any)=>Number(x.response_time_ms)).sort((a:number,b:number)=>a-b);
  const avg=times.length?Math.round(times.reduce((a:number,b:number)=>a+b,0)/times.length):0;
  const p95=times.length?times[Math.min(times.length-1,Math.ceil(times.length*.95)-1)]:0;
  const uptime=total?Number(((total-failed)/total*100).toFixed(2)):100;
  const buckets=new Map<string,any>();
  const bucketCount=range==="24h"?8:range==="30d"?30:7;
  for(let i=0;i<bucketCount;i++) {
    const d=new Date(Date.now()-(bucketCount-1-i)*(hours/bucketCount)*3600000);
    const key=range==="24h"?d.toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("en",{month:"short",day:"numeric"});
    buckets.set(key,{label:key,checks:0,failures:0,uptime:100});
  }
  rows.forEach((x:any)=>{
    const d=new Date(x.checked_at);
    const key=range==="24h"?d.toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("en",{month:"short",day:"numeric"});
    const b=buckets.get(key); if(b){b.checks++;if(x.status==="down")b.failures++;}
  });
  const uptimeTrend=Array.from(buckets.values()).map(b=>({...b,uptime:b.checks?Number(((b.checks-b.failures)/b.checks*100).toFixed(2)):100}));
  const responseTimeTrend=uptimeTrend.map((b:any)=>({label:b.label,avgMs:avg,p95Ms:p95,minMs:times.length?Math.min(...times):0,maxMs:times.length?Math.max(...times):0}));
  const codes=new Map<number,number>(); rows.forEach((x:any)=>{if(x.status_code)codes.set(x.status_code,(codes.get(x.status_code)||0)+1);});
  const statusCodeDistribution=Array.from(codes.entries()).map(([code,count])=>({code:String(code),label:`HTTP ${code}`,count,color:code>=500?"#D96C4F":code>=400?"#D6A64F":"#73A58B"}));
  const summary={uptime24h:uptime,uptime7d:uptime,uptime30d:uptime,avgResponseTimeMs:avg,p95ResponseTimeMs:p95,totalChecks24h:total,failedChecks24h:failed,uptimeTrend,responseTimeTrend,statusCodeDistribution};
  return res.json(summary);
}));

// Notification preferences are persisted, but outbound delivery providers are not configured.
const defaultSettings={emailEnabled:false,primaryEmail:"",additionalEmails:[],webhookEnabled:false,webhookUrl:"",webhookSecret:"",slackWebhookEnabled:false,slackWebhookUrl:"",notifyOnIncidentOpened:true,notifyOnIncidentResolved:true,notifyOnDegraded:true,notifyOnSslExpiry:true,minFailureThreshold:3};
router.get("/notifications/settings",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT settings FROM notification_settings WHERE user_id=$1",[userId(req)]);
  return res.json(r.rowCount?r.rows[0].settings:defaultSettings);
}));
router.put("/notifications/settings",asyncRoute(async(req,res)=>{
  const settings={...defaultSettings,...req.body};
  await pool.query("INSERT INTO notification_settings(user_id,settings) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET settings=EXCLUDED.settings,updated_at=NOW()",[userId(req),JSON.stringify(settings)]);
  return res.json(settings);
}));
router.post("/notifications/test",asyncRoute(async(req,res)=>{
  const channel=String(req.body.channel||"");
  if(!["email","webhook","slack"].includes(channel)) return res.status(400).json({message:"Unsupported notification channel."});
  return res.status(501).json({ok:false,message:"Notification delivery is not configured yet. Preferences can be saved."});
}));
router.get("/notifications/logs",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT id,channel,event,target,incident_title AS \"incidentTitle\",status,sent_at AS \"sentAt\" FROM notification_logs WHERE user_id=$1 ORDER BY sent_at DESC LIMIT 100",[userId(req)]);
  return res.json(r.rows);
}));

// Status pages.
router.get("/status-pages",asyncRoute(async(req,res)=>{
  const r=await pool.query("SELECT id,slug,title,description,custom_domain AS \"customDomain\",is_public AS \"isPublic\",show_latency AS \"showLatency\",show_incident_history AS \"showIncidentHistory\",monitor_ids AS \"monitorIds\",updated_at AS \"updatedAt\" FROM status_pages WHERE user_id=$1 ORDER BY updated_at DESC",[userId(req)]);
  return res.json(r.rows);
}));

router.put("/status-pages/:id", asyncRoute(async (req, res) => {
  const x = req.body;

  const r = await pool.query(
    `INSERT INTO status_pages (
      id,
      user_id,
      slug,
      title,
      description,
      custom_domain,
      is_public,
      show_latency,
      show_incident_history,
      monitor_ids,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      $1, $2, $3, $4, $5, $6, $7, $8, $9,
      NOW()
    )
    ON CONFLICT (user_id, slug)
    DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      custom_domain = EXCLUDED.custom_domain,
      is_public = EXCLUDED.is_public,
      show_latency = EXCLUDED.show_latency,
      show_incident_history = EXCLUDED.show_incident_history,
      monitor_ids = EXCLUDED.monitor_ids,
      updated_at = NOW()
    RETURNING
      id,
      slug,
      title,
      description,
      custom_domain AS "customDomain",
      is_public AS "isPublic",
      show_latency AS "showLatency",
      show_incident_history AS "showIncidentHistory",
      monitor_ids AS "monitorIds",
      updated_at AS "updatedAt"`,
    [
      userId(req),
      x.slug,
      x.title,
      x.description || "",
      x.customDomain || null,
      !!x.isPublic,
      !!x.showLatency,
      !!x.showIncidentHistory,
      x.monitorIds || []
    ]
  );

  return res.json(r.rows[0]);
}));


async function incidentDto(i:any) {
  const tl=await pool.query("SELECT id,type,title,description,meta,created_at FROM incident_timeline WHERE incident_id=$1 ORDER BY created_at ASC",[i.id]);
  const duration=Math.max(0,Math.floor(((i.resolved_at?new Date(i.resolved_at).getTime():Date.now())-new Date(i.started_at).getTime())/1000));
  const durationLabel=i.resolved_at?`${Math.floor(duration/60)}m ${duration%60}s`:`${Math.floor(duration/60)}m (Ongoing)`;
  return {id:i.id,title:i.title,monitorId:i.monitor_id,monitorName:i.monitor_name,monitorUrl:i.monitor_url,status:i.status,severity:i.severity,startedAt:i.started_at,resolvedAt:i.resolved_at||undefined,durationLabel,durationSeconds:duration,failureCount:i.failure_count,errorSummary:i.error_summary,httpStatusCode:i.http_status_code||undefined,notifiedChannels:[],timeline:tl.rows.map((x:any)=>({id:x.id,type:x.type,title:x.title,description:x.description,timestamp:x.created_at,meta:x.meta||undefined}))};
}
export default router;
