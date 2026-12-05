const {createDailyMath}=require('../daily-affirmations.js');
function runMathTests(createDailyMath){
  let checks=0;
  function ok(c,msg){if(!c)throw Error(msg);checks++;}
  const map=new Map(),storage={getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,v)};
  let today=new Date(2026,11,5,12);
  const m=createDailyMath({storage,now:()=>today});
  let prev=[];
  for(let i=0;i<366;i++){
    const date=new Date(2026,11,5+i,12),key=m.dateKey(date),qs=m.questions(key);
    ok(qs.length===5,"five daily questions");
    ok(new Set(qs.map(q=>q.a+"+"+q.b)).size===5,"unique daily problems");
    ok(qs.every(q=>!prev.includes(q.a+"+"+q.b)),"no consecutive repeats on day "+i);
    ok(qs.every(q=>q.answer===q.a+q.b&&new Set(q.choices).size===3&&q.choices.includes(q.answer)),"valid choices");
    ok(qs.every(q=>q.a>=1&&q.b<=[5,8,9,10][Math.min(3,Math.floor(i/4))]),"beginner progression");
    prev=qs.map(q=>q.a+"+"+q.b);
  }
  storage.setItem("cj.entries.v1",JSON.stringify({"2026-12-04":{starAwarded:true,morning:{goalsToday:"Keep me"}},"2026-12-05":{starAwarded:true}}));
  const original=storage.getItem("cj.entries.v1"),key=m.dateKey(today),qs=m.questions(key);
  ok(m.weeklyStars(key)===2,"journal stars retained");
  ok(m.award(key,0,qs[0].answer+1).kind==="retry","wrong answer retries");
  ok(m.weeklyStars(key)===2,"no wrong-answer reward");
  for(let i=0;i<5;i++){
    ok(m.award(key,i,qs[i].answer).kind==="correct","correct answer reward");
    ok(m.award(key,i,qs[i].answer).kind==="already","no duplicate reward");
    ok(m.weeklyStars(key)===3+i,"weekly total increments");
  }
  ok(m.award(key,5,1).kind==="closed","daily cap");
  const reload=createDailyMath({storage,now:()=>today});
  ok(reload.weeklyStars(key)===7,"reload retains stars");
  ok(reload.award(key,0,qs[0].answer).kind==="already","reload cannot duplicate");
  ok(storage.getItem("cj.entries.v1")===original,"journal storage unchanged");
  ok(m.award("2026-12-06",0,2).kind==="closed","future dates locked");
  today=new Date(2026,11,6,12);
  ok(m.award(key,0,qs[0].answer).kind==="closed","past dates locked");
  const next=m.dateKey(today);ok(m.award(next,0,m.questions(next)[0].answer).kind==="correct","new daily game");
  today=new Date(2026,11,7,12);ok(m.weeklyStars(m.dateKey(today))===0,"new weekly count");
  for(const forest of [false,true]){
    const nodes=new Map(),mockMap=new Map();
    class Element{
      constructor(){this.textContent="";this.children=[];this.parts=new Map();}
      setAttribute(){}
      set innerHTML(v){for(const id of ["dailyMathPrompt","dailyMathChoices","dailyMathProgress","dailyMathFeedback"])this.parts.set("#"+id,new Element());}
      querySelector(s){return this.parts.get(s);}
      append(el){this.children.push(el);}
      replaceChildren(){this.children=[];}
      addEventListener(name,fn){this[name]=fn;}
      before(el){nodes.set("card",el);}
    }
    const anchor=new Element();nodes.set("starsThisWeek",new Element());if(forest)nodes.set("forestStarsThisWeek",new Element());
    const doc={head:new Element(),createElement:()=>new Element(),querySelector:()=>anchor,getElementById:id=>nodes.get(id)};
    const mockStorage={getItem:k=>mockMap.has(k)?mockMap.get(k):null,setItem:(k,v)=>mockMap.set(k,v)};
    mockStorage.setItem("cj.entries.v1",JSON.stringify({"2026-12-05":{starAwarded:true}}));
    const queue=[],date=new Date(2026,11,5,12),ui=createDailyMath({doc,storage:mockStorage,now:()=>date,schedule:fn=>queue.push(fn)});
    ui.render(date);nodes.get("starsThisWeek").textContent="1";queue.shift()();
    const card=nodes.get("card"),choices=card.querySelector("#dailyMathChoices"),feedback=card.querySelector("#dailyMathFeedback"),q=ui.questions(ui.dateKey(date))[0];
    ok(choices.children.length===3,"answer buttons");
    choices.children.find(b=>Number(b.textContent)!==q.answer).click();
    ok(feedback.textContent.includes("try again"),"wrong choice feedback");
    ok(nodes.get("starsThisWeek").textContent==="1","wrong choice retains count");
    const correct=choices.children.find(b=>Number(b.textContent)===q.answer);correct.click();correct.click();
    ok(nodes.get("starsThisWeek").textContent==="2","one star per answer");
    if(forest)ok(nodes.get("forestStarsThisWeek").textContent==="2","forest counter");
    ok(choices.children.length===3,"next problem");
    ok(card.querySelector("#dailyMathProgress").textContent.startsWith("1 of 5"),"progress updated");
    ui.render(date);nodes.get("starsThisWeek").textContent="1";queue.shift()();
    ok(nodes.get("starsThisWeek").textContent==="2","journal redraw preserves math count");
  }
  return checks;
}
console.log(`Daily math: ${runMathTests(createDailyMath)} assertions passed`);
