'use strict';
// Clock in match milliseconds. The renderer only observes the events processed here.
window.MochiMatch = class MochiMatch {
  constructor(limit, frequency, rng=Math.random, goal=0, outings=true){
    this.goal=goal;
    this.captured=false;
    this.limit=limit;
    this.interval=5000/frequency;
    this.tempo=Math.max(1,frequency/4);
    this.random=rng;
    this.time=0;
    this.sides=[0,1].map(()=>({score:0, start:0, action:'rest', landing:Infinity, chain:0, best:0}));
    this.log=[];
    this.roll=1;
    this.end=limit;
    this.exit=null;
    // Each mochi has a 1% chance per minute after the first hour.
    if(outings&&limit>3600000){
      const waits=this.sides.map(()=>3600000+Math.floor(60000*Math.log1p(-rng())/Math.log(.99)));
      const time=Math.min(...waits);
      if(time<limit){
        const places=['千本浜','安田屋旅館','伊豆・三津シーパラダイス','沼津港','淡島','大瀬崎','長井崎','内浦の海岸','欧蘭陀館'];
        const side=waits[0]===waits[1]?Math.floor(rng()*2):Number(waits[1]<waits[0]);
        this.exit={side,time,place:places[Math.floor(rng()*places.length)]};
        this.end=time;
      }
    }
  }
  jump(i,t,continued){
    const p=this.sides[i];
    p.start=t;
    p.action='jump';
    p.score++;
    p.chain=continued?p.chain+1:1;
    p.best=Math.max(p.best,p.chain);
    const sec=Math.floor(t/1000);
    let row=this.log.at(-1);
    if(!row||row.sec!==sec){
      row={sec,chain:[0,0],count:[0,0],total:this.sides.map(s=>s.score)};
      this.log.push(row);
    }
    row.count[i]++;
    row.total[i]=p.score;
    row.chain[i]=Math.max(row.chain[i],p.chain);
    p.landing=t+550/this.tempo;
    this.last={i,t,chain:p.chain};
  }
  advance(target){
    this.time=Math.min(this.end,Math.max(this.time,target));
    for(;;){
      const next=this.roll*this.interval;
      const t=Math.min(next,this.sides[0].landing,this.sides[1].landing);
      if(t>this.time||t>=this.end)break;
      if(t===next)this.roll++;
      for(let i=0;i<2;i++){
        const p=this.sides[i];
        // Landing takes priority over an overlapping idle roll.
        if(p.landing===t){
          if(this.random()<.3)this.jump(i,t,true);
          else {p.landing=Infinity;p.action='rest';}
        } else if(t===next&&p.landing===Infinity){
          const r=this.random();
          if(r<.3){p.start=t;p.action='blink';}
          else if(r<.6)this.jump(i,t,false);
        }
      }
      // Resolve simultaneous jumps together so neither side gets priority.
      if(this.goal && Math.abs(this.sides[0].score-this.sides[1].score)>=this.goal){
        this.captured=true;
        this.exit=null;
        this.time=this.end=t;
        break;
      }
    }
    return this.time===this.end;
  }
  get outcome(){
    return this.exit?(this.exit.side?1:-1):Math.sign(this.sides[0].score-this.sides[1].score);
  }
};
