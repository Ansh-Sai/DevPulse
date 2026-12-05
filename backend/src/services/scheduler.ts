import { pool } from "../config/db";
import { runCheck } from "./checkService";

let running=false;
let timer:NodeJS.Timeout|undefined;

/**
 * Single-process development scheduler. For multi-instance production use a
 * durable queue/worker (e.g. BullMQ) to avoid duplicate probes.
 */
export function startScheduler() {
  if(timer) return;
  timer=setInterval(async()=>{
    if(running) return;
    running=true;
    try {
      const due=await pool.query(
        `SELECT m.id,m.user_id FROM monitors m
         LEFT JOIN LATERAL (
           SELECT checked_at FROM check_results WHERE monitor_id=m.id
           ORDER BY checked_at DESC LIMIT 1
         ) latest ON TRUE
         WHERE m.is_paused=FALSE
           AND (latest.checked_at IS NULL OR latest.checked_at <= NOW()-(m.interval_seconds * INTERVAL '1 second'))
         ORDER BY COALESCE(latest.checked_at,m.created_at) ASC
         LIMIT 25`
      );
      for(const item of due.rows) {
        try { await runCheck(item.user_id,item.id); }
        catch(error) { console.error("Scheduled monitor check failed:",item.id,error); }
      }
    } catch(error) {
      console.error("Monitor scheduler error:",error);
    } finally { running=false; }
  },10_000);
  timer.unref();
  console.log("DevPulse single-process scheduler started (10-second scan).");
}
export function stopScheduler() {
  if(timer) clearInterval(timer);
  timer=undefined;
}
