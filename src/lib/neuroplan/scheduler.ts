import type {AppState,Session,Task,Scores,Preferences} from './types';
import { recommendStrategies } from './strategies';
export const neutralScores:Scores={AE:50,AS:50,CLT:50,RD:50,ESN:50,TCS:50,EF:50,MC:50};
export const localDay=(date:Date|string)=>{const d=new Date(date);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const timeOnDay=(day:Date,time:string)=>{const d=new Date(day);const [h=0,m=0]=time.split(':').map(Number);d.setHours(h,m,0,0);return d;};
export const overlaps=(a:number,b:number,c:number,d:number)=>a<d&&c<b;
export function feasible(session:Pick<Session,'start'|'end'|'minutes'|'taskId'>,sessions:Session[],tasks:Task[],prefs:Preferences,now:Date):string|null{
 const start=new Date(session.start),end=new Date(session.end),task=tasks.find(t=>t.id===session.taskId);
 if(!task||start<now||end<=start||end>new Date(task.deadline))return 'Choose a future time before the task deadline.';
 if(localDay(start)!==localDay(end)||!prefs.windows.some(w=>w.day===start.getDay()&&start>=timeOnDay(start,w.start)&&end<=timeOnDay(start,w.end)))return 'That time is outside your study availability.';
 if(prefs.commitments.some(c=>(c.date?c.date===localDay(start):c.day===start.getDay())&&overlaps(+start,+end,+timeOnDay(start,c.start),+timeOnDay(start,c.end))))return 'That time conflicts with a commitment.';
 if(sessions.some(s=>overlaps(+start-5*60000,+end+5*60000,+new Date(s.start),+new Date(s.end))))return 'Leave a five-minute break between sessions.';
 if(sessions.filter(s=>localDay(s.start)===localDay(start)).reduce((n,s)=>n+s.minutes,0)+session.minutes>prefs.dailyMax)return 'That day would exceed your daily study limit.';
 return null;
}
/** Greedy deterministic slot search: deadline/importance/effort priority, profile-sized blocks,
 * preference-aware candidate ranking, five-minute breaks, and explicit unscheduled work. */
export function generateSchedule(state:AppState,scores:Scores,now:Date):Pick<AppState,'sessions'|'unplaced'>{
 const accepted=(k:string)=>state.adaptations.some(a=>a.kind===k&&a.status==='accepted');
 const block=Math.min(state.preferences.sessionLength,(scores.AS>=60||scores.CLT>=75||accepted('shorter')||accepted('chunks'))?15:60);
 const retained=state.sessions.filter(s=>s.status!=='planned'||s.locked);
 const sessions=[...retained];const unplaced:AppState['unplaced']=[];
 const tasks=state.tasks.filter(t=>t.status!=='done').sort((a,b)=>{
 const priority=(t:Task)=>new Date(t.deadline).getTime()-(t.importance==='high'?12:t.importance==='medium'?6:0)*3600000-(t.effort==='high'?2:0)*3600000;
 return priority(a)-priority(b)||a.id.localeCompare(b.id);
 });
 for(const task of tasks){
 const completed=state.observations.filter(o=>o.taskId===task.id).reduce((n,o)=>n+(o.completion==='skipped'?0:o.actualMinutes),0);
 const reserved=retained.filter(s=>s.taskId===task.id&&s.status==='planned').reduce((n,s)=>n+s.minutes,0);
 let remaining=Math.max(0,Math.ceil(Math.max(0,task.estimatedMinutes-completed)*(accepted('estimate')?1.2:1))-reserved);
 let index=0;let previousEnd=0;
 while(remaining>0){const minutes=Math.min(block,remaining);const candidates:{start:Date;rank:number}[]=[];
 for(let offset=0;offset<7;offset++){const day=new Date(now);day.setDate(day.getDate()+offset);day.setHours(0,0,0,0);
 for(const w of state.preferences.windows.filter(w=>w.day===day.getDay())){
 for(let stamp=+timeOnDay(day,w.start);stamp+minutes*60000<=+timeOnDay(day,w.end);stamp+=5*60000){const start=new Date(stamp),end=new Date(stamp+minutes*60000);if(stamp<previousEnd)continue;
 if(feasible({start:start.toISOString(),end:end.toISOString(),minutes,taskId:task.id},sessions,state.tasks,state.preferences,now))continue;
 const target=state.preferences.focusTime==='morning'?10:state.preferences.focusTime==='evening'?19:state.preferences.focusTime==='afternoon'?16:start.getHours();
 const early=scores.TCS>=60||accepted('milestones');
 candidates.push({start,rank:offset*(early?100:20)+Math.abs(start.getHours()+start.getMinutes()/60-target)*3+start.getMinutes()/100});
 }}}
 candidates.sort((a,b)=>a.rank-b.rank||+a.start-+b.start);const slot=candidates[0];
 if(!slot){unplaced.push({taskId:task.id,minutes:remaining,reason:'Not enough available time before the deadline. Extend availability, reduce work, or adjust the deadline.'});break;}
 const strategy=recommendStrategies(task,scores,state.adaptations)[0]??'Timeboxing';
 const step=task.subtasks.filter(s=>!s.done)[index%Math.max(1,task.subtasks.filter(s=>!s.done).length)]?.title||`Open your ${task.subject.toLowerCase()} materials and choose one small action.`;
 sessions.push({id:`${task.id}-${slot.start.toISOString()}`,taskId:task.id,start:slot.start.toISOString(),end:new Date(+slot.start+minutes*60000).toISOString(),minutes,locked:false,status:'planned',strategy,firstAction:strategy==='Five-minute launch'?`Spend just five minutes: ${step}`:step,why:`${minutes}-minute block${block<state.preferences.sessionLength?' shortened for your focus/complexity support or accepted adjustment':''}. Fits your ${state.preferences.focusTime==='varies'?'available':state.preferences.focusTime} study window, avoids commitments, and finishes before the deadline.${scores.TCS>=60||accepted('milestones')?' Placed earlier to leave room for milestones.':''} ${task.importance==='high'?'High importance moved this task up the queue.':''}`});
 previousEnd=+slot.start+minutes*60000+5*60000;remaining-=minutes;index++;
 }}
 return {sessions:sessions.sort((a,b)=>a.start.localeCompare(b.start)),unplaced};
}
