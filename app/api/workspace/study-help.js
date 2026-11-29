import {statements} from "./database";
const instructions={
 summary:"Summarise the supplied note in three short revision points. End with one recall question.",
 example:"Use the supplied note to teach one concept through a simple worked example.",
 explain:"Explain the supplied correct answer step by step. Address the selected option when relevant."
};
function failure(error,status){return Response.json({error},{status})}

export async function studyHelp({client,user,profile,subjects,input}){
 const task=input.task;
 if(!Object.hasOwn(instructions,task))return failure("Unknown study action.",400);
 let context;
 if(task==="explain"){
  const row=await statements(client).prepare("SELECT data FROM records WHERE uid=? AND id=? AND kind='attempt'").get(user.id,input.id);
  const attempt=row&&JSON.parse(row.data);
  const i=input.index;
  if(!attempt||!Number.isInteger(i)||i<0||i>=attempt.answers.length)return failure("Question unavailable.",404);
  if(!attempt.finished&&!(attempt.mode==="Practice"&&attempt.answers[i]!==null))return failure("Answer review opens after submission.",403);
  const s=subjects[attempt.course];
  const [question,options,key,solution]=(attempt.bank||[[s[4],s[5],s[6],s[3]],[s[7],s[8],s[9],s[10]]])[i];
  context={course:s[0],question,correct:options[key],selected:options[attempt.answers[i]]??"Unanswered",solution};
 }else{
  if(!Number.isInteger(input.course)||!profile.courses?.includes(input.course))return failure("Select an enrolled course.",403);
  const s=subjects[input.course];context={course:s[0],topic:s[2],note:s[3]};
 }
 const token=process.env.OPENROUTER_API_KEY;
 if(!token)return failure("AI study help is awaiting setup. The original study material remains available.",503);
 // Reserve both daily budgets within one SQLite write transaction.
 const date=new Date().toISOString().slice(0,10);
 const tx=await client.transaction("write");
 const db=statements(tx);
 try{
  const usage=await db.prepare("SELECT COALESCE(SUM(used),0) total,COALESCE(SUM(CASE WHEN uid=? THEN used ELSE 0 END),0) personal FROM ai_requests WHERE day=?").get(user.id,date);
  if(usage.personal>=10||usage.total>=500){await tx.rollback();return failure("Daily AI request limit reached. Try again tomorrow.",429)}
  await db.prepare("INSERT INTO ai_requests VALUES(?,?,1) ON CONFLICT(day,uid) DO UPDATE SET used=used+1").run(date,user.id);
  await tx.commit();
 }finally{tx.close()}
 try{
  const res=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},signal:AbortSignal.timeout(30000),body:JSON.stringify({model:process.env.OPENROUTER_MODEL||"deepseek/deepseek-v3.2",max_tokens:650,messages:[{role:"system",content:"You are Revora's academic tutor for students. Use clear, age-appropriate plain text. Stay grounded in the supplied material. "+instructions[task]},{role:"user",content:JSON.stringify(context)}]})});
  if(!res.ok)return failure("AI study help is temporarily unavailable. Try again later.",503);
  const result=(await res.json()).choices?.[0]?.message?.content;
  if(typeof result!=="string"||!result.trim())return failure("The tutor returned no explanation. Try again later.",502);
  return Response.json({text:result.trim()},{headers:{"Cache-Control":"no-store"}});
 }catch{return failure("The tutor could not complete this request. Try again later.",503)}
}

