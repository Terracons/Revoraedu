import {useState} from "react";
import {colleges} from "./colleges";
export function Profile({profile,courses,busy,save}){
 const [allCourses,showAll]=useState(false);
 const [step,setStep]=useState(1);
 const [draft,setDraft]=useState({university:"Federal University of Agriculture, Abeokuta",...profile,college:profile.college||"",courses:profile.courses||[],level:profile.level||"100",semester:profile.semester||"First semester"});
 function field(key,value){setDraft({...draft,[key]:value})}
 return <form className="paper setup" onSubmit={e=>{e.preventDefault();if(step===1)setStep(2);else save(draft)}}>
 <small>STEP {step} OF 2</small><h2>{step===1?"Your academic home":"Your semester"}</h2>
 {step===1?<>{[["name","Preferred name"],["university","University"]].map(([key,label])=><label key={key}>{label}<input required value={draft[key]||""} onChange={e=>field(key,e.target.value)}/></label>)}<label>College<input list="colleges" required placeholder="Search by code or college name" value={draft.college} pattern={Object.keys(colleges).join("|")} title="Select a college from the list" onChange={e=>field("college",e.target.value.toUpperCase())}/><datalist id="colleges">{Object.entries(colleges).map(([code,name])=><option key={code} value={code}>{name}</option>)}</datalist></label><label>Department<input required value={draft.department||""} onChange={e=>field("department",e.target.value)}/></label></>:<>
 <label>Level<select value={draft.level} onChange={e=>field("level",e.target.value)}>{[...new Set([draft.level,"100","200","300","400","500","600"])].map(n=><option key={n}>{n}</option>)}</select></label><label>Semester<select value={draft.semester} onChange={e=>field("semester",e.target.value)}>{[...new Set([draft.semester,"First semester","Second semester"])].map(n=><option key={n}>{n}</option>)}</select></label><h3>Choose your revision courses</h3><p>Select a college practice bank or a shared foundation course.</p><button type="button" onClick={()=>showAll(!allCourses)}>{allCourses?"Show recommended":"Browse all practice courses"}</button>{courses.map((c,i)=>(allCourses||!c.college||c.college===draft.college||draft.courses.includes(i))&&<label key={c.code}><input type="checkbox" checked={draft.courses.includes(i)} onChange={e=>field("courses",e.target.checked?[...draft.courses,i]:draft.courses.filter(v=>v!==i))}/>{c.code} · {c.title}</label>)}<button type="button" onClick={()=>setStep(1)}>Back</button></>}
 <button disabled={busy||step===2&&!draft.courses.length}>{step===1?"Continue →":"Open my dashboard →"}</button></form>
}
export function Cover({name,children}){
 return <section className="deskCover"><div className="coverCopy"><small>REVORA　/　STUDENT WORKSPACE</small><h1>{name?"Welcome back, "+name+".":"Welcome to Revora."}</h1>{children}</div><div className="books" aria-hidden="true"><i>LECTURE NOTES</i><i>PAST PAPERS</i><i>STUDY GUIDE</i></div></section>
}
export function Actions({choose}){
 return <div className="launchers">{[["Practice","Practice test","30 questions · Self-paced"],["Mock exams","Mock exam","30 questions · 30 minutes"],["Library","Study library","Notes and textbooks"]].map(([key,title,sub])=><button key={key} onClick={()=>choose(key)}><span>{title}</span><small>{sub}</small><b>↗</b></button>)}</div>
}

