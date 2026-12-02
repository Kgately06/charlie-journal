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
