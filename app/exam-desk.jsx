import {StudyHelp} from "./study-help";
import {useState} from "react";

function AnswerReview({question,answer,id,index}){
 const status=answer===null?"Unanswered":answer===question.key?"Correct":"Incorrect";
 return <div className="answerNote"><small>{status}</small>{status==="Incorrect"&&<p>Your answer: {question.options[answer]}</p>}<strong>Correct answer: {question.options[question.key]}</strong><p>{question.why}</p><StudyHelp key={index} id={id} index={index}/></div>
}
export default function ExamDesk({attempt,course,now,busy,save,submit,openLibrary}){
 const {answers,questions,finished}=attempt;
 const firstOpen=answers.indexOf(null);
 const [position,move]=useState(firstOpen<0?0:firstOpen);
 const [confirming,confirm]=useState(false);
 const [missedOnly,filter]=useState(true);
 const total=questions.length,remaining=answers.filter(a=>a===null).length;
 const score=questions.filter((q,i)=>answers[i]===q.key).length;
 const seconds=Math.max(0,Math.ceil((attempt.deadline-now)/1000));
 const q=questions[position];
 if(finished)return <section className="paper examDesk"><small>{course} · {attempt.mode}</small><h2>{score} / {total} correct</h2><p>{Math.round(100*score/total)}% score · {remaining} unanswered</p><div className="examBar"><button aria-pressed={missedOnly} onClick={()=>filter(true)}>Missed ({total-score})</button><button aria-pressed={!missedOnly} onClick={()=>filter(false)}>All questions</button><button onClick={openLibrary}>Course readings →</button></div>{missedOnly&&score===total&&<p>You answered every question correctly.</p>}{questions.map((item,i)=>(!missedOnly||answers[i]!==item.key)&&<details className="reviewItem" key={i}><summary>{i+1}. {item.text}</summary><AnswerReview id={attempt.id} index={i} question={item} answer={answers[i]}/></details>)}</section>;
 return <section className="paper examDesk"><div className="examBar"><small>{course} · {attempt.mode}</small><b>{attempt.deadline?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" remaining":"Self-paced"}</b></div><progress aria-label="Questions answered" value={total-remaining} max={total}/><small>{total-remaining} of {total} answered</small><h2>{position+1}. {q.text}</h2>{q.options.map((option,i)=><button key={i} className="row examChoice" aria-pressed={answers[position]===i} disabled={busy||attempt.mode==="Practice"&&answers[position]!==null} onClick={()=>save(position,i)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}{q.why&&<AnswerReview id={attempt.id} index={position} question={q} answer={answers[position]}/>}<div className="examBar"><button disabled={position===0||busy} onClick={()=>move(position-1)}>← Previous</button><button disabled={position===total-1||busy} onClick={()=>move(position+1)}>Next question →</button></div><details className="reviewItem"><summary>Question navigator · {remaining} unanswered</summary><div className="questionGrid">{questions.map((_,i)=><button key={i} disabled={busy} aria-current={i===position?"step":undefined} aria-label={"Question "+(i+1)+(answers[i]===null?", unanswered":", answered")} onClick={()=>move(i)}>{i+1}{answers[i]!==null?" ✓":""}</button>)}</div></details>{confirming?<div className="answerNote"><h3>Submit this session?</h3><p>{remaining?remaining+" unanswered questions will score zero.":"You have answered all questions."}</p><button disabled={busy} onClick={submit}>Confirm submission</button><button onClick={()=>confirm(false)}>Keep working</button></div>:<button disabled={busy} onClick={()=>confirm(true)}>Finish session</button>}</section>
}

