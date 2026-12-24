// Academic & Cognitive Research-Backed Interruption Classifier
// Differentiates between Genuine Biological / External Needs vs. Procrastination Excuses

export const PRESET_REASONS = [
  // Genuine Reasons (Immediate external / biological necessity)
  {
    id: 'bathroom',
    type: 'genuine',
    label: 'Bathroom / Washroom break',
    icon: '🚾',
    shortDesc: 'Biological necessity'
  },
  {
    id: 'water',
    type: 'genuine',
    label: 'Drinking water / Hydration',
    icon: '💧',
    shortDesc: 'Brain hydration improves focus'
  },
  {
    id: 'doorbell',
    type: 'genuine',
    label: 'Doorbell / Courier / Family',
    icon: '🚪',
    shortDesc: 'Unavoidable external demand'
  },
  {
    id: 'health',
    type: 'genuine',
    label: 'Physical eye strain / Headache',
    icon: '🩺',
    shortDesc: 'Health and ergonomic break'
  },
  {
    id: 'tech',
    type: 'genuine',
    label: 'Charger / Power cut / Device setup',
    icon: '🔌',
    shortDesc: 'Technical prerequisite'
  },
  {
    id: 'meal',
    type: 'genuine',
    label: 'Scheduled meal / Food',
    icon: '🍲',
    shortDesc: 'Physical sustenance'
  },

  // Procrastination Excuses (Self-regulatory avoidance / Task aversion)
  {
    id: 'phone',
    type: 'excuse',
    label: 'Checking phone / WhatsApp / Reels',
    icon: '📱',
    shortDesc: 'Dopamine distraction trap'
  },
  {
    id: 'boredom',
    type: 'excuse',
    label: 'Subject is boring / losing focus',
    icon: '🥱',
    shortDesc: 'Cognitive resistance to hard concepts'
  },
  {
    id: 'motivation',
    type: 'excuse',
    label: 'Not in mood / Waiting for inspiration',
    icon: '🧠',
    shortDesc: 'The "waiting for motivation" fallacy'
  },
  {
    id: 'tired_lazy',
    type: 'excuse',
    label: 'Feeling tired / lazy / unmotivated',
    icon: '🛋️',
    shortDesc: 'Temporary inertia masquerading as fatigue'
  },
  {
    id: 'overwhelmed',
    type: 'excuse',
    label: 'Material is too tough / Don\'t know where to start',
    icon: '📚',
    shortDesc: 'Anxiety-based avoidance'
  },
  {
    id: 'cleaning',
    type: 'excuse',
    label: 'Clean desk / organize notes / change tabs',
    icon: '🧹',
    shortDesc: 'Productive procrastination'
  },
  {
    id: 'later',
    type: 'excuse',
    label: 'I will study later tonight / tomorrow',
    icon: '⏳',
    shortDesc: 'Present bias discounting future time'
  }
];

const GENUINE_KEYWORDS = [
  'water', 'drink', 'drinking', 'hydrate', 'hydration', 'thirst', 'thirsty',
  'bathroom', 'washroom', 'restroom', 'toilet', 'loo', 'pee', 'poop', 'nature call',
  'door', 'doorbell', 'courier', 'delivery', 'amazon', 'parcel',
  'mom', 'dad', 'parent', 'parents', 'sister', 'brother', 'family',
  'headache', 'eye', 'eyes', 'strain', 'pain', 'medicine', 'fever', 'doctor', 'dizzy', 'migraine', 'health',
  'charger', 'battery', 'plug', 'laptop', 'power cut', 'electricity', 'wifi',
  'lunch', 'dinner', 'breakfast', 'food', 'meal', 'eating', 'hungry', 'emergency'
];

const EXCUSE_KEYWORDS = [
  'phone', 'whatsapp', 'insta', 'instagram', 'reel', 'reels', 'youtube', 'yt', 'shorts', 'tiktok',
  'game', 'gaming', 'chat', 'chatting', 'friend', 'friends', 'call', 'scrolling', 'scroll',
  'bored', 'boring', 'bore', 'tired', 'sleepy', 'sleep', 'lazy', 'nap', 'bed',
  'mood', 'not in mood', 'motivation', 'headspace', 'vibe', 'vibes', 'inspiration',
  'later', 'tomorrow', 'tomorrow morning', 'postpone', 'delay', 'skip',
  'overwhelm', 'overwhelmed', 'difficult', 'tough', 'hard', 'cant understand', 'cant do', 'give up',
  'clean', 'cleaning', 'organize', 'organizing', 'setup', 'music', 'song', 'songs', 'movie', 'show', 'chill', 'relax'
];

const PSYCHOLOGICAL_ADVICE = {
  phone: "Checking your phone fragments attention for up to 23 minutes after resumption (Attention Residue Effect). Put your device out of arm's reach.",
  boredom: "Boredom is your brain's emotional defense mechanism when confronting difficult GATE problems. Push past the 5-minute barrier to re-enter flow state.",
  motivation: "Action precedes motivation, not the other way around. Waiting for 'the right mood' is the #1 predictor of exam preparation failure.",
  tired_lazy: "Inertia feels identical to physical tiredness. Try splashing cold water on your face or stretching for 60 seconds instead of stopping the session.",
  overwhelmed: "When a topic feels too vast, break it down into a single subtopic or even a single formula. Just solve 1 problem first.",
  cleaning: "Productive procrastination (cleaning, reorganizing) gives the false illusion of work while evading real intellectual struggle.",
  later: "Research shows tomorrow will feel just as difficult as today. Keep the momentum alive now."
};

/**
 * Evaluates selected reason IDs and custom free text input
 * @param {string[]} selectedIds 
 * @param {string} customText 
 * @returns {Object} Evaluation report
 */
export function evaluateInterruption(selectedIds = [], customText = '') {
  let genuineScore = 0;
  let excuseScore = 0;
  const flaggedReasons = [];
  const normalizedText = (customText || '').toLowerCase();

  // 1. Evaluate selected preset IDs
  selectedIds.forEach(id => {
    const preset = PRESET_REASONS.find(r => r.id === id);
    if (preset) {
      if (preset.type === 'genuine') {
        genuineScore += 2;
      } else {
        excuseScore += 2;
        flaggedReasons.push(preset.label);
      }
    }
  });

  // 2. Evaluate free-form custom text
  if (normalizedText.trim().length > 0) {
    for (const kw of GENUINE_KEYWORDS) {
      const reg = new RegExp('\\b' + kw + '\\b', 'i');
      if (reg.test(normalizedText)) {
        genuineScore += 1.5;
        break;
      }
    }

    for (const kw of EXCUSE_KEYWORDS) {
      const reg = new RegExp('\\b' + kw + '\\b', 'i');
      if (reg.test(normalizedText)) {
        excuseScore += 2;
        flaggedReasons.push(`Mention of "${kw}"`);
        break;
      }
    }
  }

  // 3. Determine classification
  const isExcuse = excuseScore > genuineScore || (excuseScore > 0 && genuineScore === 0);
  const isGenuine = genuineScore >= excuseScore && genuineScore > 0;

  let advice = "Every study session builds permanent neural pathways. Stand strong!";
  if (flaggedReasons.length > 0) {
    if (selectedIds.includes('phone') || normalizedText.includes('phone')) advice = PSYCHOLOGICAL_ADVICE.phone;
    else if (selectedIds.includes('boredom') || normalizedText.includes('bored')) advice = PSYCHOLOGICAL_ADVICE.boredom;
    else if (selectedIds.includes('motivation') || normalizedText.includes('mood')) advice = PSYCHOLOGICAL_ADVICE.motivation;
    else if (selectedIds.includes('overwhelmed') || normalizedText.includes('tough')) advice = PSYCHOLOGICAL_ADVICE.overwhelmed;
    else if (selectedIds.includes('later') || normalizedText.includes('later')) advice = PSYCHOLOGICAL_ADVICE.later;
    else if (selectedIds.includes('cleaning')) advice = PSYCHOLOGICAL_ADVICE.cleaning;
    else advice = PSYCHOLOGICAL_ADVICE.tired_lazy;
  }

  return {
    isGenuine,
    isExcuse,
    verdict: isExcuse ? 'excuse' : (isGenuine ? 'genuine' : 'neutral'),
    title: isExcuse ? '⚠️ Procrastination Alert: False Excuse Detected' : '✓ Legitimate Study Interruption',
    badge: isExcuse ? 'Mental Resistance / Excuse' : 'Genuine Biological / External Need',
    message: isExcuse 
      ? `This break appears to be motivated by task avoidance rather than an actual barrier.`
      : `Legitimate necessity recognized. Take care of this promptly and return focused!`,
    advice,
    flaggedReasons
  };
}
