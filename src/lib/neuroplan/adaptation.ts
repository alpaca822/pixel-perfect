import type {Adaptation,AdaptationKind,Observation} from './types';
export const adjustmentInfo:Record<AdaptationKind,{title:string;description:string;change:string}>={
 launch:{title:'Make the first step smaller',description:'At least two sessions were hard to start. A smaller commitment may help.',change:'Add a five-minute launch to future sessions.'},
 shorter:{title:'Give your focus more reset points',description:'Distraction came up in at least two check-ins.',change:'Limit future focus blocks to 15 minutes.'},
 chunks:{title:'One small piece at a time',description:'At least two sessions felt overwhelming.',change:'Break future work into blocks of at most 15 minutes.'},
 milestones:{title:'Leave a little more runway',description:'At least two skipped sessions were close to their deadlines.',change:'Prefer earlier slots and checkpoints for future tasks.'},
 estimate:{title:'Give your estimates some breathing room',description:'Actual time exceeded planned time by over 20% in at least two sessions.',change:'Add a modest 20% time buffer to remaining estimates.'},
};
/** Persistent adjustments require two relevant observations and explicit consent. */
export function findAdaptations(observations:Observation[], decisions:Adaptation[],deadlines:Record<string,string>={}):{kind:AdaptationKind;count:number}[]{
 const counts:Record<AdaptationKind,number>={launch:0,shorter:0,chunks:0,milestones:0,estimate:0};
 observations.forEach(o=>{const deadline=deadlines[o.taskId];if(o.difficulty>=4)counts.launch++;if(o.barrier==='distraction')counts.shorter++;if(o.barrier==='overwhelm')counts.chunks++;if(o.actualMinutes>o.plannedMinutes*1.2)counts.estimate++;if(o.completion==='skipped'&&deadline&&new Date(deadline).getTime()-new Date(o.date).getTime()<=48*3600000)counts.milestones++;});
 return (Object.keys(counts) as AdaptationKind[]).filter(kind=>counts[kind]>=2&&!decisions.some(a=>a.kind===kind)).map(kind=>({kind,count:counts[kind]}));
}
