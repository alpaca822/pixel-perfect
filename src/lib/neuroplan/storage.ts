import {defaults,stateSchema,type AppState} from './types';
export const storageKey=(mode:'personal'|'morning'|'evening')=>`neuroplan.v1.${mode}`;
export interface StorageLike{getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void;}
export function loadState(storage:StorageLike,mode:'personal'|'morning'|'evening'):AppState{try{const raw=storage.getItem(storageKey(mode));if(!raw)return defaults();const result=stateSchema.safeParse(JSON.parse(raw));return result.success?result.data:defaults();}catch{return defaults();}}
export function saveState(storage:StorageLike,mode:'personal'|'morning'|'evening',state:AppState){storage.setItem(storageKey(mode),JSON.stringify(stateSchema.parse(state)));}
