import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {toast} from 'sonner';
import {defaults,type AppState,type Session} from '@/lib/neuroplan/types';
import {loadState,saveState,storageKey} from '@/lib/neuroplan/storage';
import {makeDemo} from '@/lib/neuroplan/demo';
import {generateSchedule,neutralScores} from '@/lib/neuroplan/scheduler';
import {scoreAssessment} from '@/lib/neuroplan/scoring';
type Mode='personal'|'morning'|'evening';
interface Context{state:AppState;setState:(next:AppState|((s:AppState)=>AppState))=>void;ready:boolean;mode:Mode;switchMode:(m:Mode)=>void;replan:()=>void;focusSession:Session|null;setFocusSession:(s:Session|null)=>void;erase:()=>void;}
const AppContext=createContext<Context|null>(null);
export function NeuroProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<AppState>(defaults);const [mode,setMode]=useState<Mode>('personal');const [ready,setReady]=useState(false);const [focusSession,setFocusSession]=useState<Session|null>(null);
 useEffect(()=>{setState(loadState(localStorage,'personal'));setReady(true);},[]);
 useEffect(()=>{if(ready){try{saveState(localStorage,mode,state);}catch{toast.error('Could not save locally. Export your data to keep a copy.');}}},[state,mode,ready]);
 function switchMode(m:Mode){const saved=loadState(localStorage,m);setState(m!=='personal'&&!saved.tasks.length?makeDemo(m,new Date()):saved);setMode(m);setFocusSession(null);}
 function replan(){setState(s=>({...s,...generateSchedule(s,s.assessmentComplete?scoreAssessment(s.answers):neutralScores,new Date())}));toast.success('Your plan has been refreshed.');}
 function erase(){localStorage.removeItem(storageKey(mode));localStorage.removeItem(`neuroplan.timer.${mode}`);setState(defaults());setFocusSession(null);toast.success('Data erased from this browser.');}
 return <AppContext.Provider value={{state,setState,mode,ready,switchMode,replan,focusSession,setFocusSession,erase}}>{children}</AppContext.Provider>;
}
export function useNeuro(){const value=useContext(AppContext);if(!value)throw new Error('NeuroProvider is required');return value;}
