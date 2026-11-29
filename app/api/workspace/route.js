import {database,statements} from "./database";
import {studyHelp} from "./study-help";
import {collegeCourses,collegeBank} from "./college-courses";
import {colleges} from "../../colleges";
import {examBank,makeQuestion} from "./questions";
import {randomBytes,scryptSync,timingSafeEqual,createHash} from "node:crypto";
import {NextResponse} from "next/server";

export const runtime="nodejs";
const digest=s=>createHash("sha256").update(s).digest("hex");
const subjects=[
 ["MTH 101","Elementary Mathematics","Sets","An intersection contains only the elements common to both sets.","Which set is the intersection of {1,2,3} and {2,3,4}?",["{1,4}","{2,3}","{1,2,3,4}"],1,"How many subsets does a three-element set have?",["3","6","8"],2,"Each element can be included or excluded, giving 2 × 2 × 2 subsets.","https://openstax.org/details/books/contemporary-mathematics"],
 ["PHY 101","General Physics","Motion","Average velocity equals displacement divided by elapsed time.","A cyclist moves 60 m east in 5 seconds. Find the average velocity.",["12 m/s east","300 m/s east","55 m/s east"],0,"A car accelerates uniformly from rest at 2 m/s² for 4 s. Find its speed.",["2 m/s","8 m/s","16 m/s"],1,"Final speed is initial speed plus acceleration multiplied by time.","https://openstax.org/details/books/university-physics-volume-1"],
 ["CHM 101","General Chemistry","Moles","Divide mass in grams by molar mass in grams per mole.","How many moles are in 36 g of water with molar mass 18 g/mol?",["0.5 mol","18 mol","2 mol"],2,"What is the mass of 0.5 mol of sodium chloride at 58.44 g/mol?",["29.22 g","58.44 g","116.88 g"],0,"Mass equals amount multiplied by molar mass.","https://openstax.org/details/books/chemistry-2e"]
];
subjects.push(...collegeCourses.map(c=>[c.code,c.title,c.terms[0][0],c.terms.map(([t,d])=>t+" — "+d).join("\n"),null,null,null,null,null,null,null,c.source]));
function check(ok,msg){if(!ok)throw Error(msg)}
export async function POST(req){
 try{
 const {action,...v}=await req.json();
 const token=req.cookies.get("revora_session")?.value||"";
 if(action==="state"&&!token)return NextResponse.json({guest:true});
 const client=await database();
 const tx=await client.transaction(action==="state"||action==="studyHelp"?"deferred":"write");
 try{
 const db=statements(tx);
 const result=await handleAction({db,client,action,v,token,req});
 await tx.commit();
 return result.tutor?await studyHelp(result.tutor):result;
 }finally{tx.close()}
 }catch(e){return NextResponse.json({error:e.message},{status:400})}
}

async function handleAction({db,client,action,v,token,req}){
 const user=await db.prepare("SELECT users.* FROM users JOIN sessions ON uid=users.id WHERE token=? AND expires>?").get(digest(token),Date.now());
 const email=String(v.email||"").trim().toLowerCase();
 if(["signup","login"].includes(action)){
 check(email.length<255&&/^\S+@\S+\.\S+$/.test(email)&&typeof v.password==="string"&&v.password.length>=8&&v.password.length<=128,"Enter an email and a password of 8 to 128 characters.");
 let account=await db.prepare("SELECT * FROM users WHERE email=?").get(email);
 if(action==="signup"){
 check(!account,"Choose another email or sign in.");
 const salt=randomBytes(16).toString("hex");
 const id=(await db.prepare("INSERT INTO users(email,salt,hash,profile) VALUES(?,?,?,?)").run(email,salt,scryptSync(v.password,salt,64).toString("hex"),"{}")).lastInsertRowid;
 account={id};
 }else check(account&&timingSafeEqual(Buffer.from(account.hash,"hex"),scryptSync(v.password,account.salt,64)),"Check your sign-in details.");
 const key=randomBytes(32).toString("hex");await db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(digest(key),account.id,Date.now()+604800000);
 const res=NextResponse.json({ok:true});res.cookies.set("revora_session",key,{httpOnly:true,sameSite:"lax",secure:req.nextUrl.protocol==="https:",path:"/",maxAge:604800});return res;
 }
 if(action==="logout"){await db.prepare("DELETE FROM sessions WHERE token=?").run(digest(token));const res=NextResponse.json({ok:true});res.cookies.delete("revora_session");return res}
 if(!user)return NextResponse.json({guest:true});
 const profile=JSON.parse(user.profile);
 if(action==="studyHelp")return {tutor:{client,user,profile,subjects,input:v}};
 const update=(id,data)=>db.prepare("UPDATE records SET data=? WHERE id=? AND uid=?").run(JSON.stringify(data),id,user.id);
 const add=async(kind,data)=>Number((await db.prepare("INSERT INTO records(uid,kind,data) VALUES(?,?,?)").run(user.id,kind,JSON.stringify(data))).lastInsertRowid);
 const day=Math.floor((Date.now()+3600000)/86400000);
 const daily=makeQuestion(day%3,day%10,2+day%12);
 if(action==="daily"){check([0,1,2].includes(v.answer),"Choose an answer.");await db.prepare("INSERT OR IGNORE INTO daily VALUES(?,?,?,?)").run(user.id,day,v.answer,Number(v.answer===daily[2]))}
 const campus=profile.university||"";
 const members=await db.prepare("SELECT id,json_extract(profile,'$.name') name FROM users WHERE json_extract(profile,'$.university')=?").all(campus);
 if(action==="post"){const body=String(v.body||"").trim();check(campus&&body.length&&body.length<=500,"Enter up to 500 characters.");if(v.reply)check(await db.prepare("SELECT id FROM posts WHERE id=? AND campus=?").get(v.reply,campus),"Unknown reply.");await db.prepare("INSERT INTO posts(uid,campus,body,reply) VALUES(?,?,?,?)").run(user.id,campus,body,v.reply||null)}
 if(action==="friend"){check(v.id!==user.id&&members.some(m=>m.id===v.id),"Choose a classmate.");const incoming=await db.prepare("UPDATE friends SET status='accepted' WHERE sender=? AND recipient=?").run(v.id,user.id);if(!incoming.changes)await db.prepare("INSERT OR IGNORE INTO friends VALUES(?,?,'pending')").run(user.id,v.id)}
 const dailyRows=await db.prepare("SELECT day,answer,points FROM daily WHERE uid=? ORDER BY day DESC").all(user.id);
 const today=dailyRows.find(r=>r.day===day);
 let streak=0;let target=today?day:day-1;for(const row of dailyRows){if(row.day!==target)break;streak++;target--}
 const social={me:user.id,members,friends:await db.prepare("SELECT * FROM friends WHERE sender=? OR recipient=?").all(user.id,user.id),posts:await db.prepare("SELECT id,uid,body,reply FROM posts WHERE campus=? ORDER BY id DESC LIMIT 60").all(campus),daily:{text:daily[0],options:daily[1],streak,...(today?{answer:today.answer,key:daily[2],why:daily[3]}:{})},leaders:await db.prepare("SELECT json_extract(u.profile,'$.name') name,SUM(d.points) score FROM daily d JOIN users u ON u.id=d.uid WHERE json_extract(u.profile,'$.university')=? AND d.day BETWEEN ? AND ? GROUP BY u.id ORDER BY score DESC LIMIT 20").all(campus,day-6,day)};
 const admin=user.email===process.env.REVORA_ADMIN_EMAIL;
 const records=async()=>(await db.prepare("SELECT * FROM records WHERE uid=? OR kind='publication' ORDER BY id DESC").all(user.id)).map(r=>({id:r.id,kind:r.kind,...JSON.parse(r.data)}));
 if(action==="profile"){check(Array.isArray(v.courses)&&v.courses.length&&v.courses.every(n=>Number.isInteger(n)&&subjects[n]),"Select your courses.");check(Object.hasOwn(colleges,v.college),"Select a college.");const data={courses:v.courses,college:v.college};for(const k of ["name","university","department","level","semester"]){data[k]=String(v[k]||"").trim().slice(0,100);check(data[k],"Complete your academic profile.")}await db.prepare("UPDATE users SET profile=? WHERE id=?").run(JSON.stringify(data),user.id)}
 if(action==="bookmark"){check(typeof v.title==="string"&&profile.courses?.includes(v.course),"Invalid bookmark");const found=(await records()).find(r=>r.kind==="bookmark"&&r.course===v.course&&r.title===v.title);if(found)await db.prepare("DELETE FROM records WHERE id=? AND uid=?").run(found.id,user.id);else await add("bookmark",{course:v.course,title:v.title.slice(0,180)})}
 if(action==="task"){check(v.title?.trim()&&v.date,"Enter a task and study date.");await add("task",{title:v.title.slice(0,180),date:v.date,done:false})}
 if(action==="toggle"){const r=(await records()).find(x=>x.kind==="task"&&x.id===v.id);check(r,"Unknown task");await update(r.id,{...r,done:!r.done})}
 if(action==="publish"){check(admin,"Admin access required.");check(v.title?.trim()&&v.body?.trim()&&subjects[v.course],"Enter course, title and content.");await add("publication",{course:v.course,title:v.title.slice(0,180),body:v.body.slice(0,30000),type:v.type==="Past paper"?"Past paper":"Lecture note",university:profile.university,session:String(v.session||"").slice(0,40)})}
 if(action==="start"){check(profile.courses?.includes(v.course),"Select the course in your profile.");check(["Mock","Practice"].includes(v.mode),"Unknown mode");
 const active=(await records()).find(r=>r.kind==="attempt"&&r.course===v.course&&r.mode===v.mode&&!r.finished&&(!r.deadline||r.deadline>Date.now()));
 return NextResponse.json({id:active?.id||await add("attempt",{course:v.course,mode:v.mode,deadline:v.mode==="Mock"?Date.now()+1800000:null,bank:v.course<3?examBank(v.course):collegeBank(v.course-3),answers:Array(30).fill(null),finished:false})})}
 if(action==="save"||action==="submit"){const r=(await records()).find(x=>x.kind==="attempt"&&x.id===v.id);check(r,"Unknown attempt");if(!r.finished){if(r.deadline&&Date.now()>=r.deadline||action==="submit")r.finished=true;else{check(Number.isInteger(v.index)&&v.index>=0&&v.index<r.answers.length&&Number.isInteger(v.answer)&&v.answer>=0&&v.answer<(r.bank?.[v.index]?.[1].length??3),"Invalid answer");r.answers[v.index]=v.answer}await update(r.id,r)}}
 const rows=(await records()).filter(r=>r.kind!=="publication"||r.university===profile.university);
 for(const r of rows.filter(r=>r.kind==="attempt")){
 if(!r.finished&&r.deadline&&Date.now()>=r.deadline){r.finished=true;await update(r.id,r)}
 const s=subjects[r.course];r.questions=(r.bank||[[s[4],s[5],s[6],s[3]],[s[7],s[8],s[9],s[10]]]).map(([text,options,key,why],i)=>({text,options,...(r.finished||r.mode==="Practice"&&r.answers[i]!==null?{key,why}:{})}));
 delete r.bank;
 }
 return NextResponse.json({profile:JSON.parse((await db.prepare("SELECT profile FROM users WHERE id=?").get(user.id)).profile),admin,social,rows:rows.map(({bank,...publicRow})=>publicRow),courses:subjects.map((s,i)=>({college:collegeCourses[i-3]?.college,code:s[0],title:s[1],topic:s[2],note:s[3],book:s[11]}))});
}
