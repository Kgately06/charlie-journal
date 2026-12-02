// Stable daily choices: returning to an entry restores its holiday outfit.
const holidayJudyOutfits = {
  assets: {
    'elf-footies': { src: 'assets/judy/elf-footies.webp', alt: 'Judy in green elf footie pajamas and a red bow' },
    'snowflake-footies': { src: 'assets/judy/snowflake-footies.webp', alt: 'Judy in blue snowflake footie pajamas holding a candy cane' },
    'peppermint-coat': { src: 'assets/judy/peppermint-coat-v2.webp', alt: 'Judy in a pink winter coat, blue pom-pom hat, and boots holding a peppermint lollipop' },
    'santa-sweater': { src: 'assets/judy/santa-sweater.webp', alt: 'Judy in a Santa hat and Christmas-tree sweater holding a candy cane' }
  },
  pick(weather, date, night) {
    const day = date.getDate() - 1;
    if (night) return ['christmas-pajamas', 'elf-footies', 'snowflake-footies'][day % 3];
    if (weather === 'winter' || weather === 'chilly') return ['winter', 'peppermint-coat'][day % 2];
    if (weather === 'rain') return 'rain';
    return ['christmas-sweater', 'santa-sweater'][day % 2];
  }
};
