// Quotes were supplied by the journal owner; uncertain author credits are omitted.
// Named adaptations are labeled rather than presented as verbatim quotations.
const dailyAffirmations = (() => {
  const morning = [
  "I am worthy of love and respect.",
  "I am bigger than my doubts, bolder than my fears, and stronger than my obstacles.",
  "Do something that makes your soul smile.",
  "Believe you can change the world, then take a step. — Inspired by Steve Jobs’s “Think Different” message",
  "Attitude is the little thing that makes a big difference.",
  "If you tell the truth, you never have to remember anything.",
  "Don’t be pushed around by the fears in your mind. Be led by the dreams in your heart.",
  "You’re braver than you believe, stronger than you seem, and smarter than you think. — Christopher Robin, Pooh’s Grand Adventure",
  "Embrace the unknown; it carries hidden possibilities.",
  "Be yourself; everyone else is already taken.",
  "Just because it’s hard doesn’t mean it’s impossible. You can do it.",
  "I am powerful and capable.",
  "Success is earned, not found.",
  "It is not what the world holds for you; it’s what you bring to it.",
  "Small, steady steps create a long-lasting impact.",
  "Every moment is a fresh beginning.",
  "One small positive thought in the morning can change your day.",
  "Celebrate the ordinary as if it were extraordinary.",
  "Be the change that you wish to see in the world. — Inspired by Gandhi",
  "You only live once, but if you do it right, once is enough. — Mae West",
  "The universe has the most beautiful plans for you. Trust in them.",
  "I choose my own feelings today. Today I choose happiness.",
  "Healthy choices are small but powerful.",
  "Your time will come. Keep building.",
  "Remember what you want and keep going until you accomplish it.",
  "Today will be a great day, so wake up and smile.",
  "Every habit shapes your future self.",
  "Each healthy decision honors your future self.",
  "Dedication is the bridge between goals and results.",
  "I’m grateful for a new day.",
  "Dream big and don’t let anyone tell you you can’t be what you want to be. — Inspired by Zootopia"
];
  const night = [
  "Spend time with people who remind you how amazing you are on the days you forget.",
  "Accept that all things will pass.",
  "I am so grateful for the people who love and support me.",
  "I’m grateful for every little thing.",
  "Crying is not a sign of weakness. My feelings deserve kindness.",
  "I can look for meaning and hope, even when I don’t understand everything yet.",
  "Hakuna Matata. No worries. — The Lion King",
  "Thank the little things that make your day.",
  "Self-care is a foundation for a thriving life.",
  "Your progress is amazing. You’ve done so much already, and you’re still going.",
  "Trust the process.",
  "At the end of the day, know you did your best and be okay with that.",
  "Drink more water; your body will thank you.",
  "Gratitude helps you fall in love with the life that you already have.",
  "Happiness is in doing, not only in getting what you want.",
  "High five yourself for getting through the week.",
  "I can rest without having everything figured out.",
  "One kind thing I did today matters.",
  "I am learning, even on the days that feel tricky.",
  "My mistakes do not take away my worth.",
  "I can be proud of trying something new.",
  "There is room for all of my feelings here.",
  "I deserve kindness from myself as well as others.",
  "My body worked hard today. Now it can rest.",
  "I can ask for help and still be brave.",
  "Today had little moments worth remembering.",
  "I brought something special to this day just by being me.",
  "Tomorrow gives me another chance to practice.",
  "I don’t have to compare my progress with anyone else’s.",
  "I can let today settle and take a peaceful breath.",
  "I am loved on my busy days and my quiet days."
];
  function messages(date, period) {
    const pool = period === 'night' ? night : morning;
    const day = date.getDate() - 1;
    return [0, 10, 20].map(offset => pool[(day + offset) % pool.length]);
  }
  function render(date) {
    for (const period of ['morning', 'night']) {
      const words = messages(date, period);
      for (const [index, position] of ['top', 'bottom'].entries()) {
        const spans = document.querySelectorAll(`#${period}Page .notebookNotes--${position} span`);
        if (spans[0]) { spans[0].textContent = words[index === 0 ? 0 : 2]; spans[0].hidden = false; }
        for (let i = 1; i < spans.length; i++) { spans[i].textContent = ''; spans[i].hidden = true; }
      }
    }
    dailyMath?.render(date);
  }
  function scratch(date, field) { return messages(date, field === 'nightAffirmation' ? 'night' : 'morning')[1]; }
  function resolve(date, field, saved) {
    const pool = field === 'nightAffirmation' ? night : morning;
    const margins = messages(date, field === 'nightAffirmation' ? 'night' : 'morning');
    return pool.includes(saved) && saved !== margins[0] && saved !== margins[2] ? saved : scratch(date, field);
  }
  function another(date, field, current) {
    const pool = field === 'nightAffirmation' ? night : morning;
    const words = messages(date, field === 'nightAffirmation' ? 'night' : 'morning');
    let index = pool.indexOf(current);
    for (let step = 1; step <= pool.length; step++) {
      const candidate = pool[(Math.max(index, 0) + step) % pool.length];
      if (candidate !== current && candidate !== words[0] && candidate !== words[2]) return candidate;
    }
    return scratch(date, field);
  }
  return { render, scratch, messages, resolve, another };
})();


// Shared by the regular and December editions.
function createDailyMath({doc, storage, now=()=>new Date(), schedule=fn=>Promise.resolve().then(fn)}) {
  const mathKey="cj.math.v1", journalKey="cj.entries.v1", total=5, dayMs=86400000, launch=Date.UTC(2026,11,5)/dayMs;
  function dateKey(d) {return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  function dayNumber(key){return Date.parse(key+"T00:00:00Z")/dayMs;}
  function keyForDay(day){return new Date(day*dayMs).toISOString().slice(0,10);}
  function read(key){
    const raw=storage.getItem(key);
    if(raw===null)return {};
    const data=JSON.parse(raw);
    if(!data||typeof data!=="object"||Array.isArray(data))throw Error("Invalid saved data");
    return data;
  }
  function solved(data,key){const n=data[key];return Number.isInteger(n)&&n>=0&&n<=total?n:0;}
  const limits=[5,8,9,10];
  const pools=limits.map((max,level)=>{
    const pool=[];
    for(let a=1;a<=max;a++)for(let b=a;b<=max;b++)pool.push({a,b});
    const hash=q=>Math.imul((q.a*41+q.b*17)^(level*491+12345),2654435761)>>>0;
    return pool.sort((a,b)=>hash(a)-hash(b));
  });
  const offsets=[0];
  const group=(level,start)=>Array.from({length:total},(_,i)=>pools[level][(start+i)%pools[level].length]);
  const step=(level,day)=>day*total+Math.floor(day/Math.floor(pools[level].length/total));
  for(let level=1;level<pools.length;level++){
    const previous=group(level-1,offsets[level-1]+step(level-1,3));
    const available=pools[level].findIndex((_,i)=>group(level,i).every(q=>!previous.some(p=>p.a===q.a&&p.b===q.b)));
    offsets.push(Math.max(0,available));
  }
  function questions(key){
    const day=dayNumber(key)-launch;
    if(!Number.isInteger(day)||day<0)return [];
    const level=Math.min(3,Math.floor(day/4));
    return group(level,offsets[level]+step(level,day-level*4)).map((q,i)=>{
      const answer=q.a+q.b,choices=[answer-1,answer,answer+1],shift=(day+i)%3;
      return {...q,answer,choices:choices.slice(shift).concat(choices.slice(0,shift))};
    });
  }
  function award(key,index,answer){
    if(key!==dateKey(now()))return {kind:"closed"};
    const quiz=questions(key);
    if(!Number.isInteger(index)||!quiz[index])return {kind:"closed"};
    const data=read(mathKey),current=solved(data,key);
    if(index!==current)return {kind:"already",count:current};
    if(answer!==quiz[index].answer)return {kind:"retry",count:current};
    data[key]=current+1;
    storage.setItem(mathKey,JSON.stringify(data));
    return {kind:"correct",count:current+1};
  }
  function weeklyStars(key){
    const journal=read(journalKey),math=read(mathKey),day=dayNumber(key),monday=day-(new Date(day*dayMs).getUTCDay()+6)%7;
    let count=0;
    for(let i=0;i<7;i++){const k=keyForDay(monday+i);count+=(journal[k]?.starAwarded?1:0)+solved(math,k);}
    return count;
  }
  let selected=null,generation=0,card,prompt,buttons,progress,feedback,lastDisplay="";
  function mount(){
    if(card)return;
    const anchor=doc.querySelector("main.book");
    if(!anchor)return;
    const style=doc.createElement("style");
    style.textContent="#dailyMath{box-sizing:border-box;width:min(100%,34rem);max-width:100%;margin:12px auto;padding:16px;border:2px solid #d9b66d;border-radius:18px;background:#fffaf0;color:#332b42;text-align:center;box-shadow:0 3px 10px #0001}#dailyMath h2{margin:0 0 6px;font-size:1.35rem;color:#332b42}#dailyMath p{margin:8px 0;color:#332b42}#dailyMathPrompt{font-size:1.85rem;font-weight:700}#dailyMathChoices{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}#dailyMathChoices button{min-width:68px;min-height:48px;padding:8px 14px;border:2px solid #a78acb;border-radius:12px;background:#fff;color:#332b42;font:inherit;font-weight:700;font-size:1.3rem;cursor:pointer}#dailyMathChoices button:focus-visible{outline:3px solid #7151a0;outline-offset:3px}#dailyMathFeedback{min-height:1.5em;font-weight:700}#dailyMathProgress{font-size:.95rem}";
    doc.head.append(style);
    card=doc.createElement("section");
    card.id="dailyMath";
    card.setAttribute("aria-labelledby","dailyMathTitle");
    card.innerHTML='<h2 id="dailyMathTitle">⭐ Daily Math Stars</h2><p id="dailyMathProgress"></p><p id="dailyMathPrompt"></p><div id="dailyMathChoices" role="group" aria-label="Choose the answer"></div><p id="dailyMathFeedback" role="status" aria-live="polite"></p>';
    anchor.before(card);
    prompt=card.querySelector("#dailyMathPrompt");buttons=card.querySelector("#dailyMathChoices");progress=card.querySelector("#dailyMathProgress");feedback=card.querySelector("#dailyMathFeedback");
  }
  function updateCounter(key){
    const count=String(weeklyStars(key));
    for(const id of ["starsThisWeek","forestStarsThisWeek"]){const el=doc.getElementById(id);if(el&&el.textContent!==count)el.textContent=count;}
  }
  function paint(key,message="",force=false){
    mount();if(!card)return;
    let count;
    try{count=solved(read(mathKey),key);updateCounter(key);}
    catch{prompt.textContent="Your progress could not be loaded.";buttons.replaceChildren();feedback.textContent="Please reopen the journal and try again.";lastDisplay="";return;}
    const quiz=questions(key),playable=key===dateKey(now())&&quiz.length===total,display=key+"|"+count+"|"+playable;
    if(!force&&display===lastDisplay)return;
    lastDisplay=display;progress.textContent=`${count} of ${total} math stars earned`;buttons.replaceChildren();
    if(!playable){prompt.textContent=count===total?"You finished this day's math!":"A fresh math game is waiting today.";feedback.textContent="Choose Today to play today's questions.";return;}
    if(count===total){prompt.textContent="🌟 Five stars! You did it!";feedback.textContent=message||"Come back tomorrow for five new questions.";return;}
    const q=quiz[count];prompt.textContent=`${q.a} + ${q.b} = ?`;feedback.textContent=message||"Choose the correct answer.";
    for(const answer of q.choices){
      const button=doc.createElement("button");button.type="button";button.textContent=String(answer);
      button.addEventListener("click",()=>{
        if(selected!==key)return;
        try{
          const result=award(key,count,answer);
          if(result.kind==="retry"){feedback.textContent="Not quite. You can try again! 💜";return;}
          paint(key,result.kind==="correct"?"⭐ Great job! You earned a star!":"",true);
        }catch{feedback.textContent="Your star couldn't be saved. Please try again.";}
      });
      buttons.append(button);
    }
  }
  function render(date){
    selected=dateKey(date);const version=++generation;
    // The two journal editions render their existing journal-only counts synchronously.
    // Recalculate the combined count afterwards without altering either journal's data.
    schedule(()=>{if(version===generation)paint(selected);});
  }
  function refresh(){if(selected)paint(selected);}
  return {render,refresh,questions,award,weeklyStars,dateKey};
}

const dailyMath = typeof document === 'undefined' ? null : createDailyMath({doc:document,storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}});
if(dailyMath){
  window.addEventListener('storage',event=>{if(!event.key||event.key==='cj.math.v1'||event.key==='cj.entries.v1') dailyMath.refresh();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')dailyMath.refresh();});
}
if(typeof module!=='undefined'&&module.exports)module.exports={createDailyMath};
