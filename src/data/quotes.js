export const MOTIVATIONAL_QUOTES = [
  {
    quote: "You have to dream before your dreams can come true.",
    author: "Dr. A.P.J. Abdul Kalam",
    role: "Former President & Missile Man of India"
  },
  {
    quote: "Arise, awake, and stop not until the goal is reached.",
    author: "Swami Vivekananda",
    role: "Philosopher & Spiritual Leader"
  },
  {
    quote: "We can only see a short distance ahead, but we can see plenty there that needs to be done.",
    author: "Alan Turing",
    role: "Father of Modern Computer Science"
  },
  {
    quote: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
    role: "Philosopher"
  },
  {
    quote: "The only way to learn a new programming language is by writing programs in it. The only way to crack GATE is by solving problems.",
    author: "Dennis Ritchie (adapted)",
    role: "Creator of C & Unix"
  },
  {
    quote: "Discipline is choosing between what you want now and what you want most.",
    author: "Abraham Lincoln",
    role: "16th U.S. President"
  },
  {
    quote: "I would rather have questions that can't be answered than answers that can't be questioned.",
    author: "Richard P. Feynman",
    role: "Nobel Laureate in Physics"
  },
  {
    quote: "Success in GATE is not about 14 hours of study in 1 day. It is about 5 hours of relentless focus every single day for 365 days.",
    author: "GATE AIR 1 Advice",
    role: "Topper Mindset"
  },
  {
    quote: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
    role: "Turing Award Winner"
  },
  {
    quote: "An investment in knowledge pays the best interest.",
    author: "Benjamin Franklin",
    role: "Polymath & Statesman"
  },
  {
    quote: "Small daily improvements over time lead to stunning results.",
    author: "Robin Sharma",
    role: "Author"
  },
  {
    quote: "Focus on the process, not just the AIR. The rank is simply an automatic byproduct of conceptual clarity and disciplined test analysis.",
    author: "Aspirant Wisdom",
    role: "GATE Mantra"
  }
];

export function getRandomQuote() {
  const index = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
  return MOTIVATIONAL_QUOTES[index];
}
