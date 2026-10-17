import type { Adaptation, Scores, Task } from './types';
export const templates:Record<Task['type'],string[]>={homework:['Read the instructions','Solve the first question','Complete the remaining questions','Check your answers'],exam:['Identify topics','Review key concepts','Practice retrieval questions','Review mistakes'],essay:['Clarify the prompt','Create an outline','Draft sections','Revise and proofread'],project:['Define the goal','Break down the deliverables','Complete the first section','Review the result'],research:['Define research question','Gather sources','Organize evidence','Develop draft','Review deliverables'],reading:['Preview the headings','Read one section','Recall the main ideas'],other:['Choose a starting point','Complete the first step','Review your work']};
export const strategyReasons:Record<string,string>={'Five-minute launch':'A tiny starting commitment may make beginning feel less costly.','Short focus blocks':'Shorter blocks offer frequent reset points when attention drifts.','Task chunking':'Smaller deliverables may reduce the mental load of a complex task.','Intermediate milestones':'Earlier checkpoints help spread work rather than leaving it all to the deadline.','Distraction reduction':'Removing competing cues may make it easier to stay with one task.','Imperfect first draft':'A deliberately rough draft can reduce pressure to get everything right immediately.','Time-estimation tracking':'Comparing estimates with actual minutes can improve future planning.','Retrieval practice':'Recalling information without notes can reveal what needs another look.','Spaced practice':'Returning to a subject across several days gives repeated opportunities to recall it.','Timeboxing':'A clear start, stop, and next step provides structure for your session.'};
export function recommendStrategies(task:Task,scores:Scores,adaptations:Adaptation[]):string[]{
 const has=(kind:string)=>adaptations.some(a=>a.kind===kind&&a.status==='accepted');
 const choices:string[]=[];
 if(scores.AE>=60||has('launch')) choices.push('Five-minute launch');
 if(scores.AS>=60||has('shorter')) choices.push('Short focus blocks');
 if(scores.CLT>=60||has('chunks')) choices.push('Task chunking');
 if(scores.RD>=60) choices.push('Distraction reduction');
 if(scores.TCS>=60||has('milestones')) choices.push('Intermediate milestones');
 if(scores.EF>=60) choices.push('Imperfect first draft');
 if(scores.MC>=60||has('estimate')) choices.push('Time-estimation tracking');
 if(task.type==='exam') choices.push('Retrieval practice','Spaced practice');
 choices.push('Timeboxing'); return [...new Set(choices)];
}
