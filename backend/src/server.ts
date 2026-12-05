import dotenv from "dotenv";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { pool } from "./config/db";
import apiRouter from "./routes/api";
import { startScheduler, stopScheduler } from "./services/scheduler";

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  throw new Error("Set JWT_SECRET to a random string of at least 24 characters in backend/.env");
}
const app=express();
const port=Number(process.env.PORT)||4000;
const allowed=(process.env.CORS_ORIGIN||"http://localhost:5173").split(",").map(x=>x.trim());

app.disable("x-powered-by");
app.use(cors({origin:(origin,callback)=>{
  if(!origin || allowed.includes("*") || allowed.includes(origin)) return callback(null,true);
  return callback(new Error("Origin not allowed by CORS."));
},credentials:true}));
app.use(express.json({limit:"100kb"}));

app.get("/",(_req,res)=>res.json({name:"DevPulse API",version:"1.0.0",status:"running"}));
app.get("/api/v1/health",async(_req,res)=>{
  try { await pool.query("SELECT 1"); return res.json({status:"ok",database:"connected"}); }
  catch { return res.status(503).json({status:"error",database:"disconnected"}); }
});
app.use("/api/v1",apiRouter);

app.use((err:unknown,_req:Request,res:Response,_next:NextFunction)=>{
  const message=err instanceof Error?err.message:"Unexpected server error.";
  console.error("[DevPulse API]",err);
  if(/valid URL|Only HTTP|credentials|Local and internal|Private or reserved|resolves to a private|could not be resolved|Hostname could not be resolved|Unsupported HTTP method|Interval must|Timeout must|Expected status code|Failure threshold/.test(message)) {
    return res.status(400).json({message});
  }
  if(message==="Monitor not found.") return res.status(404).json({message});
  if(message==="Monitor is paused.") return res.status(409).json({message});
  return res.status(500).json({message:"Internal server error."});
});
app.use((_req,res)=>res.status(404).json({message:"API route not found."}));

const server=app.listen(port,()=>{ console.log(`DevPulse API listening at http://localhost:${port}`); startScheduler(); });
async function shutdown(){
  server.close();
  await pool.end();
  process.exit(0);
}
process.on("SIGINT",()=>void shutdown());
process.on("SIGTERM",()=>void shutdown());
