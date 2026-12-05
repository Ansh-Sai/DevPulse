import { pool } from "../config/db";
import { assertPublicUrl } from "../utils/urlSafety";

export async function runCheck(userId:string,monitorId:string) {
  const q=await pool.query("SELECT * FROM monitors WHERE id=$1 AND user_id=$2",[monitorId,userId]);
  if(!q.rowCount) throw new Error("Monitor not found.");
  const m=q.rows[0];
  if(m.is_paused) throw new Error("Monitor is paused.");
  const start=performance.now();
  let status:"up"|"down"|"degraded"="down", code:number|null=null, error:string|null=null;
  try {
    const url=await assertPublicUrl(m.url);
    const response=await fetch(url,{
      method:m.method, redirect:"manual", signal:AbortSignal.timeout(m.timeout_seconds*1000),
      headers:{"User-Agent":"DevPulse/1.0"}
    });
    code=response.status;
    status=code===m.expected_status_code?"up":"down";
    if(status==="down") error=`Expected HTTP ${m.expected_status_code}; received HTTP ${code}.`;
    await response.body?.cancel().catch(()=>undefined);
  } catch(e) { error=e instanceof Error?e.message:"Health check failed."; }
  const elapsed=Math.max(0,Math.round(performance.now()-start));
  if(status==="up" && elapsed>1000) status="degraded";
  const saved=await pool.query(
    `INSERT INTO check_results(monitor_id,status,status_code,response_time_ms,error_message)
     VALUES($1,$2,$3,$4,$5) RETURNING *`,[monitorId,status,code,elapsed,error]
  );
  await updateIncidentState(userId,m,saved.rows[0]);
  return {id:saved.rows[0].id,monitorId,checkedAt:saved.rows[0].checked_at,status,statusCode:code??0,responseTimeMs:elapsed,region:"local",...(error?{errorMessage:error}:{})};
}

async function updateIncidentState(userId:string,monitor:any,check:any) {
  const recent=await pool.query(
    "SELECT status FROM check_results WHERE monitor_id=$1 ORDER BY checked_at DESC LIMIT $2",
    [monitor.id,monitor.consecutive_failures_threshold]
  );
  const failures=recent.rows.length===monitor.consecutive_failures_threshold && recent.rows.every((r:any)=>r.status==="down");
  const active=await pool.query("SELECT * FROM incidents WHERE monitor_id=$1 AND status <> 'resolved' ORDER BY started_at DESC LIMIT 1",[monitor.id]);
  if(failures && !active.rowCount) {
    const ins=await pool.query(
      `INSERT INTO incidents(user_id,monitor_id,title,status,severity,failure_count,error_summary,http_status_code)
       VALUES($1,$2,$3,'ongoing','critical',$4,$5,$6) RETURNING *`,
      [userId,monitor.id,`${monitor.name} is unavailable`,monitor.consecutive_failures_threshold,check.error_message||"Consecutive health checks failed.",check.status_code]
    );
    await pool.query(
      "INSERT INTO incident_timeline(incident_id,type,title,description,meta) VALUES($1,'detected','Incident detected',$2,$3)",
      [ins.rows[0].id,check.error_message||"Health check failed.",`${monitor.consecutive_failures_threshold} consecutive failures`]
    );
  } else if(active.rowCount && check.status!=="down") {
    const incident=active.rows[0];
    await pool.query("UPDATE incidents SET status='resolved',resolved_at=NOW() WHERE id=$1",[incident.id]);
    await pool.query(
      "INSERT INTO incident_timeline(incident_id,type,title,description,meta) VALUES($1,'resolved','Service recovered','A health check returned the expected status code.',$2)",
      [incident.id,`HTTP ${check.status_code}`]
    );
  } else if(active.rowCount && check.status==="down") {
    await pool.query("UPDATE incidents SET failure_count=failure_count+1,error_summary=$1,http_status_code=$2 WHERE id=$3",
      [check.error_message||"Health check failed.",check.status_code,active.rows[0].id]);
  }
}
