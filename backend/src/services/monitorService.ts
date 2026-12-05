import { pool } from "../config/db";
import { assertPublicUrl } from "../utils/urlSafety";

const validMethods = ["GET","POST","PUT","DELETE"];
const toStatus = (row: any, checks: any[]) => {
  const latest = checks[0];
  const status = row.is_paused ? "paused" : !latest ? "operational" :
    latest.status === "down" ? "down" : latest.status === "degraded" ? "degraded" : "operational";
  const recentChecks = checks.slice(0,50).map((c:any) => ({
    id:c.id, monitorId:row.id, checkedAt:c.checked_at, status:c.status,
    statusCode:c.status_code ?? 0, responseTimeMs:c.response_time_ms, region:c.region,
    ...(c.error_message ? {errorMessage:c.error_message} : {})
  }));
  const recentTicks = checks.slice(0,24).reverse().map((c:any) => ({
    id:c.id, timestamp:c.checked_at, status:c.status, responseTimeMs:c.response_time_ms, statusCode:c.status_code ?? 0
  }));
  const good = checks.filter((c:any)=>c.status!=="down").length;
  const uptime = checks.length ? Number((good/checks.length*100).toFixed(2)) : 100;
  const times = checks.map((c:any)=>Number(c.response_time_ms)).filter((n:number)=>Number.isFinite(n));
  const avg = times.length ? Math.round(times.reduce((a:number,b:number)=>a+b,0)/times.length) : 0;
  return {
    id:row.id, name:row.name, url:row.url, method:row.method,
    status, intervalSeconds:row.interval_seconds, timeoutSeconds:row.timeout_seconds,
    expectedStatusCode:row.expected_status_code, uptimePercentage:uptime, uptime7d:uptime,
    uptime30d:uptime, avgResponseTimeMs:avg, minResponseTimeMs:times.length?Math.min(...times):0,
    maxResponseTimeMs:times.length?Math.max(...times):0,
    lastCheckedAt:latest?.checked_at || row.created_at,
    sslValid:row.url.startsWith("https://"), sslExpiresInDays:0,
    consecutiveFailuresThreshold:row.consecutive_failures_threshold, region:"local",
    recentTicks, recentChecks, createdAt:row.created_at
  };
};

export async function getMonitor(userId:string,id:string) {
  const r=await pool.query("SELECT * FROM monitors WHERE id=$1 AND user_id=$2",[id,userId]);
  if(!r.rowCount) return null;
  const [checks,uptime] = await Promise.all([
    pool.query("SELECT * FROM check_results WHERE monitor_id=$1 ORDER BY checked_at DESC LIMIT 50",[id]),
    pool.query(
      `SELECT
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '24 hours' AND status <> 'down') AS good24,
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '24 hours') AS total24,
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '7 days' AND status <> 'down') AS good7,
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '7 days') AS total7,
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '30 days' AND status <> 'down') AS good30,
        COUNT(*) FILTER (WHERE checked_at >= NOW()-INTERVAL '30 days') AS total30
       FROM check_results WHERE monitor_id=$1`,[id])
  ]);
  const dto=toStatus(r.rows[0],checks.rows);
  const pct=(good:any,total:any)=>Number(total?((Number(good)/Number(total))*100).toFixed(2):100);
  return {...dto,uptimePercentage:pct(uptime.rows[0].good24,uptime.rows[0].total24),
    uptime7d:pct(uptime.rows[0].good7,uptime.rows[0].total7),
    uptime30d:pct(uptime.rows[0].good30,uptime.rows[0].total30)};
}
export async function listMonitors(userId:string) {
  const r=await pool.query("SELECT * FROM monitors WHERE user_id=$1 ORDER BY created_at DESC",[userId]);
  const out=[];
  for(const row of r.rows) out.push(await getMonitor(userId,row.id));
  return out;
}
export async function createMonitor(userId:string,input:any) {
  await assertPublicUrl(input.url);
  if(!validMethods.includes(input.method || "GET")) throw new Error("Unsupported HTTP method.");
  const interval=input.intervalSeconds ?? 60;
  const timeout=input.timeoutSeconds ?? 5;
  const expected=input.expectedStatusCode ?? 200;
  const threshold=input.consecutiveFailuresThreshold ?? 3;
  if(![30,60,300].includes(interval)) throw new Error("Interval must be 30, 60 or 300 seconds.");
  if(!Number.isInteger(timeout)||timeout<1||timeout>60) throw new Error("Timeout must be between 1 and 60 seconds.");
  if(!Number.isInteger(expected)||expected<100||expected>599) throw new Error("Expected status code must be between 100 and 599.");
  if(!Number.isInteger(threshold)||threshold<1||threshold>20) throw new Error("Failure threshold must be between 1 and 20.");
  const r=await pool.query(
    `INSERT INTO monitors(user_id,name,url,method,interval_seconds,timeout_seconds,expected_status_code,consecutive_failures_threshold)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [userId,input.name.trim(),input.url,input.method||"GET",interval,timeout,expected,threshold]
  );
  return getMonitor(userId,r.rows[0].id);
}
export async function updateMonitor(userId:string,id:string,input:any) {
  const current=await pool.query("SELECT * FROM monitors WHERE id=$1 AND user_id=$2",[id,userId]);
  if(!current.rowCount) return null;
  const old=current.rows[0];
  const name=input.name ?? old.name, url=input.url ?? old.url, method=input.method ?? old.method;
  await assertPublicUrl(url);
  if(!validMethods.includes(method)) throw new Error("Unsupported HTTP method.");
  const interval=input.intervalSeconds ?? old.interval_seconds;
  const timeout=input.timeoutSeconds ?? old.timeout_seconds;
  const expected=input.expectedStatusCode ?? old.expected_status_code;
  const threshold=input.consecutiveFailuresThreshold ?? old.consecutive_failures_threshold;
  if(![30,60,300].includes(interval)) throw new Error("Interval must be 30, 60 or 300 seconds.");
  if(!Number.isInteger(timeout)||timeout<1||timeout>60) throw new Error("Timeout must be between 1 and 60 seconds.");
  if(!Number.isInteger(expected)||expected<100||expected>599) throw new Error("Expected status code must be between 100 and 599.");
  if(!Number.isInteger(threshold)||threshold<1||threshold>20) throw new Error("Failure threshold must be between 1 and 20.");
  await pool.query(
    `UPDATE monitors SET name=$1,url=$2,method=$3,interval_seconds=$4,timeout_seconds=$5,
     expected_status_code=$6,consecutive_failures_threshold=$7,is_paused=$8,updated_at=NOW()
     WHERE id=$9 AND user_id=$10`,
    [name,url,method,interval,timeout,expected,threshold,input.isPaused ?? old.is_paused,id,userId]
  );
  return getMonitor(userId,id);
}
export async function deleteMonitor(userId:string,id:string) {
  const r=await pool.query("DELETE FROM monitors WHERE id=$1 AND user_id=$2 RETURNING id",[id,userId]);
  return Boolean(r.rowCount);
}
