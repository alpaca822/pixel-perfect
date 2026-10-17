import {defaults,type AppState} from './types';
import {scoreAssessment} from './scoring';
import {generateSchedule} from './scheduler';
/** Fictional students share exactly the same assignments, never personal storage. */
export function makeDemo(mode:'morning'|'evening',now:Date):AppState{
 const state=defaults();state.preferences.name=mode==='morning'?'Alex':'Jordan';state.preferences.focusTime=mode;state.preferences.sessionLength=mode==='morning'?15:45;state.preferences.windows=[0,1,2,3,4,5,6].map(day=>({day,start:'08:00',end:'21:00'}));state.assessmentComplete=true;
 state.answers=mode==='morning'?[5,4,2,5,4,2,4,5,5,4,4,2,3,3,3,3]:[2,2,5,1,2,4,2,2,2,2,2,4,2,2,4,5];
 const deadline=(days:number)=>{const d=new Date(now);d.setDate(d.getDate()+days);d.setHours(23,59,0,0);return d.toISOString();};
 state.tasks=[{id:'demo-bio',title:'Review cell division',subject:'Biology',type:'exam',deadline:deadline(2),estimatedMinutes:60,importance:'high',effort:'medium',notes:'Fictional example assignment.',status:'todo',subtasks:[{id:'b1',title:'Review mitosis diagrams',done:false},{id:'b2',title:'Practice recall questions',done:false}]},{id:'demo-essay',title:'Draft the literature essay',subject:'English',type:'essay',deadline:deadline(4),estimatedMinutes:90,importance:'high',effort:'high',notes:'Fictional example assignment.',status:'todo',subtasks:[{id:'e1',title:'Outline your main argument',done:false},{id:'e2',title:'Draft the opening paragraph',done:false}]},{id:'demo-math',title:'Practice quadratic equations',subject:'Math',type:'homework',deadline:deadline(5),estimatedMinutes:45,importance:'medium',effort:'medium',notes:'Fictional example assignment.',status:'todo',subtasks:[{id:'m1',title:'Solve the first practice problem',done:false}]}];
 return {...state,...generateSchedule(state,scoreAssessment(state.answers),now)};
}
