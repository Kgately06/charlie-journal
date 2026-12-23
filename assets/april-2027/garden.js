// The garden is independent of journal entries and star rewards.
const springGarden = (() => {
  const key = 'cj.april2027.garden.v1';
  const prompts = [
    'Invent a silly name for a flower that tells jokes.',
    'Find three different shades of green.',
    'Draw a tiny front door for a garden fairy.',
    'Listen for a minute. What is the quietest sound you can hear?',
    'Pretend you’re a seed. Stretch slowly until you’re a sunflower.',
    'Pick two colors for a butterfly and draw its wings.',
    'Find something that looks like a raindrop.',
    'Think of a kind thing to say to someone and say it.',
    'Make a rainstorm with your fingers. Start softly and end with thunder!',
    'Look at the sky. Give today’s sky a paint color name.',
    'Count the petals on a flower in a picture or outside.',
    'Make up a two-line poem about a bumblebee.',
    'Find a pattern that repeats, like stripes on a leaf.',
    'Think of a friend. Which flower would you give them and why?',
    'Draw a map of the path through your dream garden.',
    'Name three things you might see after it rains.',
    'Make a butterfly shadow with your hands.',
    'Give an imaginary garden snail a name and a destination.',
    'Find two things that are yellow and one that is blue.',
    'Take three slow breaths, like you’re smelling a flower.',
    'Think of a way to give an empty box a second life.',
    'It’s Earth Day! Choose one small way to save water today and try it.',
    'Invent a book title about a rabbit who lives under a rosebush.',
    'Draw a rainbow using only your three favorite colors.',
    'Spot something tiny that you usually walk right past.',
    'Imagine a flower that smells like your favorite breakfast. What does it look like?',
    'Teach someone your best bee dance.',
    'Name one thing that took practice before you got better at it.',
    'Pick a spot in your garden where a ladybug could take a nap.',
    'Give your garden a name and tell someone about your favorite part.'
  ];
  const items = ['Tulip','Daisy','Butterfly','Ladybug','Sunflower','Bluebell'];
  let day, root, choice = null, moving = false;
  const find = id => root.querySelector('#'+id);
  const icon = i => '<img alt="" width="36" height="36" src="assets/april-2027/'+items[i].toLowerCase()+'.svg">';
  function read() {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid garden');
    const occupied = new Set();
    for (const [d,v] of Object.entries(data)) {
      if (!Number.isInteger(+d) || +d<1 || +d>30 || !v) throw Error('Invalid day');
      if (v.spot == null) continue;
      if (!Number.isInteger(v.spot) || v.spot < 0 || v.spot >= 30 || occupied.has(v.spot) ||
          !Number.isInteger(v.item) || !items[v.item]) throw Error('Invalid garden spot');
      occupied.add(v.spot);
    }
    return data;
  }
  function update(change) {
    try {
      const data = read();
      change(data);
      localStorage.setItem(key, JSON.stringify(data));
      choice = null;
      moving = false;
      draw();
    } catch {
      find('gardenMessage').textContent = 'Couldn’t save your garden on this device. Try again.';
    }
  }
  function plant(spot) {
    if (choice == null) return;
    update(data => {
      const current = data[day];
      if (!current || (current.spot != null && !moving)) return;
      const other = Object.values(data).find(v=>v.spot===spot);
      if (other && other !== current) {
        if (current.spot == null) return;
        other.spot = current.spot;
      }
      data[day] = {spot,item:choice};
    });
  }
  function draw() {
    let data;
    try { data = read(); }
    catch {
      find('gardenMessage').textContent = 'Your garden could not be opened. Try reopening this page.';
      find('gardenDone').disabled = true;
      return;
    }
    const current = data[day];
    const placed = current?.spot != null;
    const picking = current && (!placed || moving);
    const count = Object.values(data).filter(v=>v.spot != null).length;
    find('gardenCount').textContent = count+' of 30 planted';
    find('gardenPrompt').textContent = prompts[day-1];
    find('gardenDate').textContent = 'April '+day;
    find('gardenDone').hidden = !!current;
    find('gardenMove').hidden = !placed;
    find('gardenMove').textContent = moving ? 'Cancel' : 'Change my spot or pick';
    find('gardenChoices').hidden = !picking;
    find('gardenMessage').textContent = !current ? 'Finish the challenge to earn a garden pick.' :
      !picking ? (count===30 ? 'Your garden is full! You grew it one day at a time.' :
      items[current.item]+' saved! Come back for another challenge tomorrow.') :
      choice == null ? 'Choose a flower or a garden friend.' :
      moving ? 'Tap a spot to place your pick. Occupied spots will swap.' : 'Tap an empty spot in the garden.';
    for (const [i,button] of [...find('gardenChoices').children].entries())
      button.setAttribute('aria-pressed',String(i===choice));
    for (const [spot,cell] of [...find('gardenPlots').children].entries()) {
      const entry = Object.entries(data).find(([,v])=>v.spot===spot);
      cell.disabled = choice == null || (!!entry && !moving);
      cell.classList.toggle('myPick',current?.spot===spot);
      cell.innerHTML = entry ? icon(entry[1].item) : '<span aria-hidden="true">+</span>';
      cell.setAttribute('aria-label','Spot '+(spot+1)+(entry ? ', '+items[entry[1].item]+', April '+entry[0] : ', empty'));
    }
  }
  function mount() {
    root=document.getElementById('garden');
    root.innerHTML = '<div class="gardenLine"><strong id="gardenDate"></strong><span id="gardenCount"></span></div>'+
      '<p id="gardenPrompt"></p><button type="button" id="gardenDone">I did it!</button>'+
      '<div id="gardenChoices" role="group" aria-label="Choose a garden pick" hidden></div>'+
      '<p id="gardenMessage" role="status"></p><div id="gardenPlots" role="group" aria-label="My spring garden"></div>'+
      '<button type="button" id="gardenMove" hidden></button>';
    find('gardenDone').onclick = () => update(data=>{data[day] ||= {};});
    find('gardenMove').onclick = () => {
      moving = !moving;
      choice = null;
      draw();
    };
    items.forEach((name,i)=>{
      const button = document.createElement('button');
      button.type='button';
      button.innerHTML=icon(i)+name;
      button.onclick=()=>{choice=i;draw();};
      find('gardenChoices').append(button);
    });
    for (let i=0;i<30;i++) {
      const cell = document.createElement('button');
      cell.type='button';
      cell.onclick=()=>plant(i);
      find('gardenPlots').append(cell);
    }
    window.addEventListener('storage',event=>{
      if (!event.key || event.key===key) {choice=null;moving=false;draw();}
    });
  }
  function render(next) {
    if (!root) mount();
    if (next !== day) {day=next;choice=null;moving=false;}
    draw();
  }
  return {render};
})();
