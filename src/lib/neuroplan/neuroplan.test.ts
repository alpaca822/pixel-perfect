import {describe,it,expect} from 'vitest';
import {scoreAssessment,reverseQuestions} from './scoring';
import {defaults,type Observation} from './types';
import {generateSchedule,neutralScores,overlaps,feasible} from './scheduler';
import {findAdaptations} from './adaptation';
import {saveState,loadState,storageKey} from './storage';
import {makeDemo} from './demo';
function at<T>(values:T[],index:number):T{const value=values[index];if(value===undefined)throw new Error(`Missing test fixture at ${index}`);return value;}
const now=new Date('2026-10-19T07:00:00');
const build=()=>{const s=defaults();s.preferences.windows=[0,1,2,3,4,5,6].map(day=>({day,start:'08:00',end:'21:00'}));s.tasks=[{id:'a',title:'Essay',subject:'English',type:'essay',deadline:'2026-10-21T20:00:00',estimatedMinutes:180,importance:'high',effort:'high',notes:'',status:'todo',subtasks:[]}];return s;};
const observation=(id:string):Observation=>({id,sessionId:id,taskId:'a',date:'2026-10-19T10:00:00',completion:'partial',actualMinutes:35,plannedMinutes:25,difficulty:4,focus:2,barrier:'distraction',strategy:'Timeboxing'});
describe('Exact assessment',()=>{
 it('normalizes all neutral paired responses to 50',()=>expect(Object.values(scoreAssessment(Array(16).fill(3)))).toEqual(Array(8).fill(50)));
 it('reverse scores exactly Q3 Q6 Q12 Q15 Q16 with 6-answer',()=>{expect(reverseQuestions).toEqual([3,6,12,15,16]);const a=Array(16).fill(1);reverseQuestions.forEach(n=>a[n-1]=5);expect(Object.values(scoreAssessment(a))).toEqual(Array(8).fill(0));});
 it('averages consecutive pairs on the exact 0–100 scale',()=>expect(scoreAssessment([5,4,2,5,4,2,4,5,5,4,4,2,3,3,3,3])).toEqual({AE:87.5,AS:87.5,CLT:75,RD:87.5,ESN:87.5,TCS:75,EF:50,MC:50}));
 it('rejects incomplete answers and answers outside 1–5',()=>{expect(()=>scoreAssessment(Array(16).fill(0))).toThrow();expect(()=>scoreAssessment([1])).toThrow();});
});
describe('Deterministic scheduling',()=>{
 it('produces the same schedule for identical inputs',()=>expect(generateSchedule(build(),neutralScores,now)).toEqual(generateSchedule(build(),neutralScores,now)));
 it('never overlaps and leaves at least five-minute breaks',()=>{const plan=generateSchedule(build(),neutralScores,now);for(let i=0;i<plan.sessions.length;i++)for(let j=i+1;j<plan.sessions.length;j++)expect(overlaps(+new Date(at(plan.sessions,i).start)-300000,+new Date(at(plan.sessions,i).end)+300000,+new Date(at(plan.sessions,j).start),+new Date(at(plan.sessions,j).end))).toBe(false);});
 it('respects the 120 minute daily maximum',()=>{const plan=generateSchedule(build(),neutralScores,now);const sums:Record<string,number>={};plan.sessions.forEach(s=>{const day=new Date(s.start).toDateString();sums[day]=(sums[day]||0)+s.minutes;});expect(Object.values(sums).every(n=>n<=120)).toBe(true);});
 it('does not schedule after the task deadline',()=>{const s=build();const plan=generateSchedule(s,neutralScores,now);expect(plan.sessions.length).toBeGreaterThan(0);expect(plan.sessions.every(x=>new Date(x.end)<=new Date(at(s.tasks,0).deadline))).toBe(true);});
 it('does not intersect fixed commitments',()=>{const s=build();s.preferences.commitments=[{day:1,title:'Sports',start:'08:00',end:'18:00'}];const plan=generateSchedule(s,neutralScores,now);expect(plan.sessions.filter(x=>new Date(x.start).getDay()===1).every(x=>new Date(x.start).getHours()>=18)).toBe(true);});
 it('flags impossible work instead of inventing slots',()=>{const s=build();s.preferences.windows=[];expect(at(generateSchedule(s,neutralScores,now).unplaced,0).minutes).toBe(180);expect(generateSchedule(s,neutralScores,now).sessions).toHaveLength(0);});
 it('retains completed and locked sessions across replans',()=>{const s=build();s.sessions=generateSchedule(s,neutralScores,now).sessions;at(s.sessions,0).locked=true;at(s.sessions,1).status='completed';const result=generateSchedule(s,neutralScores,now);expect(result.sessions).toContainEqual(at(s.sessions,0));expect(result.sessions).toContainEqual(at(s.sessions,1));});
 it('identical demo assignments produce morning short blocks vs evening long blocks',()=>{const a=makeDemo('morning',now),b=makeDemo('evening',now);expect(a.tasks).toEqual(b.tasks);expect(at(a.sessions,0).minutes).toBe(15);expect(at(b.sessions,0).minutes).toBe(45);expect(new Date(a.sessions.find(s=>s.taskId==='demo-bio')?.start||'').getHours()).toBe(10);expect(new Date(b.sessions.find(s=>s.taskId==='demo-bio')?.start||'').getHours()).toBe(19);});
 it('move validation rejects unavailable time',()=>{const s=build();expect(feasible({taskId:'a',start:'2026-10-19T02:00:00',end:'2026-10-19T02:25:00',minutes:25},[],s.tasks,s.preferences,now)).toBeTruthy();});
});
describe('Adaptive safeguards',()=>{
 it('requires two observations for persistent suggestions',()=>{expect(findAdaptations([observation('1')],[])).toEqual([]);expect(findAdaptations([observation('1'),observation('2')],[]).map(x=>x.kind)).toContain('shorter');});
 it('does not repeat rejected adjustments',()=>expect(findAdaptations([observation('1'),observation('2')],[{kind:'shorter',status:'rejected',evidenceCount:2}]).some(x=>x.kind==='shorter')).toBe(false));
 it('accepted shorter-block adjustment changes future plans to 15 minutes',()=>{const s=build();s.preferences.sessionLength=45;s.adaptations=[{kind:'shorter',status:'accepted',evidenceCount:2}];expect(generateSchedule(s,neutralScores,now).sessions.every(x=>x.minutes<=15)).toBe(true);});
 it('rejected shorter-block adjustment does not change 45-minute preference',()=>{const s=build();s.preferences.sessionLength=45;s.adaptations=[{kind:'shorter',status:'rejected',evidenceCount:2}];expect(at(generateSchedule(s,neutralScores,now).sessions,0).minutes).toBe(45);});
 it('launch adaptation produces an actual five-minute first action',()=>{const s=build();s.adaptations=[{kind:'launch',status:'accepted',evidenceCount:2}];expect(at(generateSchedule(s,neutralScores,now).sessions,0).firstAction).toContain('five minutes');});
 it('estimate adaptation increases remaining work by exactly 20%',()=>{const s=build();s.adaptations=[{kind:'estimate',status:'accepted',evidenceCount:2}];const p=generateSchedule(s,neutralScores,now);expect(p.sessions.reduce((n,x)=>n+x.minutes,0)+p.unplaced.reduce((n,x)=>n+x.minutes,0)).toBe(216);});
 it('skipped work returns to the feasible scheduling queue',()=>{const s=build();s.sessions=generateSchedule(s,neutralScores,now).sessions;at(s.sessions,0).status='skipped';s.observations=[{...observation(at(s.sessions,0).id),completion:'skipped',actualMinutes:0}];const result=generateSchedule(s,neutralScores,now);expect(result.sessions.filter(x=>x.status==='planned').reduce((n,x)=>n+x.minutes,0)).toBe(180);});
 it('never changes original assessment responses',()=>{const s=build();const before=[...s.answers];s.adaptations=[{kind:'chunks',status:'accepted',evidenceCount:2}];generateSchedule(s,neutralScores,now);expect(s.answers).toEqual(before);});
});
describe('Local persistence',()=>{
 const map=new Map<string,string>();const storage={getItem:(k:string)=>map.get(k)||null,setItem:(k:string,v:string)=>{map.set(k,v);},removeItem:(k:string)=>{map.delete(k);}};
 it('round trips saved state across refresh',()=>{const s=build();saveState(storage,'personal',s);expect(loadState(storage,'personal')).toEqual(s);});
 it('keeps demo data separate from personal data',()=>{const s=build();saveState(storage,'personal',s);saveState(storage,'morning',makeDemo('morning',now));expect(loadState(storage,'personal')).toEqual(s);expect(storageKey('personal')).not.toBe(storageKey('morning'));});
 it('safely recovers invalid stored data',()=>{storage.setItem(storageKey('evening'),'{broken');expect(loadState(storage,'evening')).toEqual(defaults());storage.setItem(storageKey('evening'),'{"version":999}');expect(loadState(storage,'evening')).toEqual(defaults());});
});
