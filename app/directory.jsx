"use client";
import {useState} from "react";
import entries from "./course-index.json";
import {colleges} from "./colleges";
const prefixes={COLAMRUD:"AEM AER ARD",COLERM:"WMA EMT FRM FIS",COLVET:"VBA VBP VCT VPT VPM VCS VPR VCC",COLENGS:"MCE ABE ELE CVE MTE",COLCOMPS:"CSC CPS IFT",COLPHYS:"MTS PHY PHS CHM STA STS GLY",COLBIOS:"BIO BCH MCB BOT ZOO",COLFHEC:"FST HSM NTD HTM",COLENDS:"ETS ECO BAM ACC BFN",COLPLANTS:"PBS CPT HRT PCP SLM",COLANIM:"ABG ANN ANP PRM ANS"};
const calendar="https://funaab.edu.ng/wp-content/uploads/sixth.pdf";
const catalog=[...entries,...[["ETS 101","Entrepreneurial Studies"],["ETS 205","Entrepreneurial Marketing"],["ETS 207","Start-up Funding and Basic Financial Literacy"],["ECO 101","Introduction to Microeconomics"],["ECO 102","Introduction to Macroeconomics"]].map(([code,title])=>[code,title,"University Calendar 2019–2022",calendar])];
export function Directory({college=""}){
 const [group,setGroup]=useState(college),[search,setSearch]=useState(""),[limit,setLimit]=useState(12);
 const list=catalog.filter(([code,title,dept])=>(!group||prefixes[group]?.split(" ").includes(code.split(" ")[0]))&&[code,title,dept].join(" ").toLowerCase().includes(search.toLowerCase().trim()));
 return <details className="paper"><summary>Explore the FUNAAB course directory</summary><p>Browse archived lecture materials by subject area. Check current registration for this semester.</p><label>College area<select value={group} onChange={e=>{setGroup(e.target.value);setLimit(12)}}><option value="">All areas</option>{Object.entries(colleges).map(([code,name])=><option value={code} key={code}>{name}</option>)}</select></label><label>Find course or topic<input value={search} onChange={e=>{setSearch(e.target.value);setLimit(12)}} placeholder="Course code, title or department"/></label><p>{list.length} listings</p>{list.slice(0,limit).map(([code,title,dept,url],i)=><a className="row" href={url} target="_blank" rel="noreferrer" key={i}><small>{code}</small>{title} ↗</a>)}{list.length>limit&&<button type="button" onClick={()=>setLimit(limit+24)}>Show more</button>}<p><a href="https://funaab.edu.ng/opencourseware/">FUNAAB OpenCourseWare</a> · <a href={calendar}>University calendar</a></p></details>
}
