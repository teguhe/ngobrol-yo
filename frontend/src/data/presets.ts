import type { Persona, TopicPreset } from '../types';

export const DEFAULT_PERSONAS: Persona[] = [
  {
    id: 'formal-coach',
    name: 'Formal Coach',
    emoji: '👔',
    style: 'Structured, articulate & professional',
    description: 'Ideal for job interviews, business presentations, and formal negotiations.',
    accentColor: '#A78BFA',
  },
  {
    id: 'casual-buddy',
    name: 'Casual Buddy',
    emoji: '😎',
    style: 'Friendly, relaxed & everyday slang',
    description: 'Great for daily small talk, hobbies, movies, and natural idioms.',
    accentColor: '#4EFA8B',
  },
  {
    id: 'barista',
    name: 'Coffee Barista',
    emoji: '☕',
    style: 'Warm, fast-paced & service-oriented',
    description: 'Practice ordering food, travel chit-chat, and quick real-world responses.',
    accentColor: '#FACC15',
  },
  {
    id: 'tech-lead',
    name: 'Tech Lead',
    emoji: '💻',
    style: 'Clear, analytical & collaborative',
    description: 'Discuss system design, standups, code reviews, and tech career growth.',
    accentColor: '#38BDF8',
  },
];

export const DEFAULT_TOPICS: TopicPreset[] = [
  { id: 'job-interview', title: 'Job Interview', category: 'Career', emoji: '💼' },
  { id: 'travel', title: 'Airport & Travel', category: 'Lifestyle', emoji: '✈️' },
  { id: 'coffee-order', title: 'Ordering Coffee', category: 'Daily', emoji: '☕' },
  { id: 'daily-standup', title: 'Daily Tech Standup', category: 'Work', emoji: '🚀' },
  { id: 'restaurant', title: 'Dining Out', category: 'Daily', emoji: '🍽️' },
  { id: 'small-talk', title: 'Weekend Plans', category: 'Social', emoji: '🎉' },
];
