import {createClient as remoteClient} from "@libsql/client/web";
import {mkdirSync} from "node:fs";
let client;
let ready;
const schema=[
 "CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,hash TEXT,salt TEXT,profile TEXT)",
 "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER)",
 "CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY,uid INTEGER,kind TEXT,data TEXT)",
 "CREATE TABLE IF NOT EXISTS daily(uid INTEGER,day INTEGER,answer INTEGER,points INTEGER,PRIMARY KEY(uid,day))",
 "CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,uid INTEGER,campus TEXT,body TEXT,reply INTEGER)",
 "CREATE TABLE IF NOT EXISTS friends(sender INTEGER,recipient INTEGER,status TEXT,PRIMARY KEY(sender,recipient))",
 "CREATE TABLE IF NOT EXISTS ai_requests(day TEXT,uid INTEGER,used INTEGER,PRIMARY KEY(day,uid))"
];
export async function database(){
 if(!client){
  let url=process.env.TURSO_DATABASE_URL;
  if(!url){
   if(process.env.VERCEL)throw Error("Configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on Vercel.");
   mkdirSync(".revora",{recursive:true});
   url="file:.revora/workspace.sqlite";
  }
  const createClient=url.startsWith("file:")?(await import("@libsql/client")).createClient:remoteClient;
  client=createClient({url,authToken:process.env.TURSO_AUTH_TOKEN});
 }
 if(!ready)ready=client.batch(schema,"write").catch(e=>{ready=null;throw e});
 await ready;
 return client;
}
export function statements(connection){
 return {prepare(sql){
  const execute=(args)=>connection.execute({sql,args});
  return {
   all:async(...args)=>(await execute(args)).rows,
   get:async(...args)=>(await execute(args)).rows[0],
   run:async(...args)=>{const r=await execute(args);return {lastInsertRowid:Number(r.lastInsertRowid),changes:r.rowsAffected}}
  };
 }};
}

