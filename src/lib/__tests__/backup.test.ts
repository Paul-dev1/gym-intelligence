import { describe,expect,it } from 'vitest';
import {validateBackup} from '../backup';
import type {ExportV1} from '../../types';
const valid: ExportV1={
 app:'gym-intelligence',schemaVersion:1,exportedAt:'2026-10-17T21:00:00.000Z',
 exercises:[{id:'ex',name:'Bankdrücken',nameEn:'Bench Press',muscle:'Brust',secondary:['Trizeps'],equipment:'Bank',instructions:'Langsam absenken',mistake:'Schwung',alternatives:'',range:'6–12'}],
 plans:[{id:'plan',name:'Test',createdAt:1,updatedAt:1,days:[{id:'day',name:'A',exercises:[{id:'pe',exerciseId:'ex',sets:3,minReps:8,maxReps:12,restSeconds:90,notes:''}]}]}],
 sessions:[{id:'session',planId:'plan',dayId:'day',dayName:'A',startedAt:10,endedAt:100,note:''}],
 sets:[{id:'set',sessionId:'session',planExerciseId:'pe',exerciseId:'ex',weight:30,reps:8,rir:2,kind:'work',completedAt:50}],
 preferences:[]
};
describe('Backup-Validierung',()=>{
 it('nimmt ein gültiges Schema-1-Backup an',()=>expect(validateBackup(valid)).toEqual(valid));
 it('lehnt unbekannte Versionen ab',()=>expect(()=>validateBackup({...valid,schemaVersion:99})).toThrow());
 it('lehnt beschädigte Übungsreferenzen ab',()=>expect(()=>validateBackup({...valid,sets:[{...valid.sets[0],exerciseId:'missing'}]})).toThrow());
 it('lehnt doppelte Datensätze ab',()=>expect(()=>validateBackup({...valid,sets:[valid.sets[0],valid.sets[0]]})).toThrow());
 it('lehnt negative Lastwerte ab',()=>expect(()=>validateBackup({...valid,sets:[{...valid.sets[0],weight:-2}]})).toThrow());
});
