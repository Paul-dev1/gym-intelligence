import {describe,expect,it} from 'vitest';
import type {Exercise, WorkoutSet} from '../../types';
import {comparedWeight,estimated1RM,identifyExercise,rankedPRs,recordsFor,type SocialPR} from './records';

const bench:Exercise={
  id:'ex-001',name:'Bankdrücken Langhantel',nameEn:'Bench',muscle:'Brust',secondary:[],
  equipment:'Langhantel',instructions:'',mistake:'',alternatives:'',range:''
};
const workout=(id:string,weight:number,reps:number,completedAt:number,kind:WorkoutSet['kind']='work'):WorkoutSet=>({
  id,sessionId:'s',planExerciseId:'p',exerciseId:bench.id,weight,reps,completedAt,kind,rir:null
});
describe('Freundevergleich',()=>{
  it('uses the Epley formula but leaves an actual single unchanged',()=>{
    expect(estimated1RM(100,1)).toBe(100);
    expect(estimated1RM(90,10)).toBeCloseTo(120);
  });
  it('requires matching catalog/custom identity, equipment, variant and weight basis',()=>{
    const known=identifyExercise(bench,'Eng  Mit Pause','total');
    expect(known?.key).toBe(identifyExercise(bench,'eng mit pause','total')?.key);
    expect(known?.key).not.toBe(identifyExercise(bench,'eng mit pause','per-implement')?.key);
    expect(known?.key).not.toBe(identifyExercise({...bench,equipment:'Kurzhantel'},'eng mit pause','total')?.key);
    expect(known?.key).not.toBe(identifyExercise({...bench,custom:true},'eng mit pause','total')?.key);
    const custom={...bench,custom:true};
    expect(identifyExercise(custom,'eng mit pause','total')?.key).toBe(identifyExercise({...custom,id:'other'},'eng mit pause','total')?.key);
    expect(identifyExercise(bench,'   ','total')).toBeNull();
  });
  it('exports daily best weights and estimates without clock time and excludes warmups or invalid sets',()=>{
    const valid=recordsFor([workout('1',95,1,1),workout('2',120,1,2,'warmup'),workout('3',90,1,3),workout('4',90,10,4),
      workout('5',101,1,5),workout('6',-100,4,6),workout('7',100,1.5,7)],bench.id);
    expect(valid.map(x=>[x.weight,x.reps])).toEqual([[101,1],[90,10]]);
    expect(valid.every(x=>x.recorded_at.endsWith('T00:00:00.000Z'))).toBe(true);
    const prior=recordsFor([workout('1',120,1,1),workout('2',100,1,2*86400000)],bench.id);
    expect(prior.map(x=>x.weight)).toEqual([120,100]);
    expect(Object.keys(valid[0]).sort()).toEqual(['recorded_at','reps','weight']);
  });
  it('only treats 0 kg as a shareable lift for explicit added-weight exercises',()=>{
    const set=workout('1',0,10,1);
    expect(recordsFor([set],bench.id)).toEqual([]);
    expect(recordsFor([set],bench.id,true)[0]).toMatchObject({weight:0,reps:10});
  });
  it('filters incompatible and older records, ranks once per owner, and gives tie ranks',()=>{
    const rec=(owner:string,weight:number,reps:number,time:number,exercise_key='k'):SocialPR=>({
      owner,username:owner,label:'Bankdrücken',exercise_key,recorded_at:new Date(time).toISOString(),weight,reps
    });
    const data=[rec('a',100,1,5),rec('a',101,1,1),rec('b',100,1,6),rec('c',90,10,7),rec('d',300,1,8,'other')];
    expect(rankedPRs(data,'k','weight',4).map(x=>[x.pr.owner,x.rank])).toEqual([['a',1],['b',1],['c',3]]);
    expect(rankedPRs(data,'k','e1rm',4)[0].pr.owner).toBe('c');
    expect(comparedWeight(data[0],data[3]).kg).toBe(10);
    expect(comparedWeight(data[0],data[3]).pct).toBeCloseTo(100/9);
  });
});
