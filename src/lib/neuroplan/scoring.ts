import { dimensions, type Scores } from './types';
export const questions = [
'I often know exactly what I need to do but struggle to begin.',
'Starting a task feels mentally costly even when the task is important.',
'I can stay focused on a single task for long periods without becoming distracted.',
'I frequently switch between tasks before finishing them.',
'When a task contains many steps or requirements, I feel overwhelmed.',
'I can usually determine a clear starting point even when a project is complex.',
'I choose activities that feel rewarding now over tasks that benefit me later.',
'I find it difficult to resist checking my phone or entertainment while working.',
'I perform much better when someone provides a clear structure or plan.',
'Without external deadlines or accountability, I struggle to stay consistent.',
'I often delay serious work until deadlines feel close.',
'I spread work consistently across the available time before a deadline.',
'Worrying about doing something poorly sometimes prevents me from starting.',
'Stress or anxiety significantly interferes with my ability to focus.',
'I can accurately predict how long most tasks will take me.',
'I notice quickly when I become distracted while working.',
];
export const reverseQuestions = [3,6,12,15,16];
/** Exact exploratory survey formula. Higher scores indicate support need, not ability. */
export function scoreAssessment(answers:number[]):Scores {
 if(answers.length!==16 || answers.some(a=>!Number.isInteger(a)||a<1||a>5)) throw new Error('Answer all 16 questions with a value from 1 to 5.');
 const processed = answers.map((a,i)=>reverseQuestions.includes(i+1)?6-a:a);
 return Object.fromEntries(dimensions.map((d,i)=>[d,((((processed[i*2]??3)+(processed[i*2+1]??3))/2-1)/4)*100])) as Scores;
}
export const dimensionInfo = {
 AE:{name:'Starting',description:'How much support may help you begin an assignment.',strategy:'Five-minute launch',example:'Open your notes and write one thing you want to work on.'},
 AS:{name:'Focus',description:'How much support may help you stay with one task.',strategy:'Short focus blocks',example:'Work on one topic for 15 minutes, then take a break.'},
 CLT:{name:'Complexity',description:'How much support may help you manage multi-step work.',strategy:'Task chunking',example:'Turn your assignment into three small, specific actions.'},
 RD:{name:'Distraction',description:'How much support may help with competing rewards.',strategy:'Distraction reduction',example:'Put your phone out of reach for the next session.'},
 ESN:{name:'Structure',description:'How useful clear steps and accountability may feel.',strategy:'Timeboxing',example:'Choose one step, a start time, and a stopping point.'},
 TCS:{name:'Deadline',description:'How much support may help spread work before a deadline.',strategy:'Intermediate milestones',example:'Finish your outline two days before your draft is due.'},
 EF:{name:'Pressure',description:'How much support may help with worry around studying.',strategy:'Imperfect first draft',example:'Write a rough first paragraph without editing it.'},
 MC:{name:'Self-Monitoring',description:'How much support may help with time estimates and noticing focus.',strategy:'Time-estimation tracking',example:'Compare your estimate with the time the task actually took.'},
};
export const supportBand=(s:number)=>s<=20?'Low reported support need':s<=40?'Light support may help':s<=60?'Moderate support may help':s<=80?'Strong support may help':'Very strong support may help';
export const disclaimer='Your NeuroProfile is an exploratory planning estimate based on self-reported habits. It is not a diagnosis or permanent brain type. Your strategies and preferences can change over time.';
