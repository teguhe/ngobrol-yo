import type { Persona, TopicPreset } from '../types';
import type { Lang } from '../i18n/translations';

export function getPersonas(lang: Lang): Persona[] {
  if (lang === 'id') {
    return [
      {
        id: 'formal-coach',
        name: 'Pelatih Formal',
        emoji: '👔',
        style: 'Terstruktur, artikulatif & profesional',
        description: 'Ideal untuk wawancara kerja, presentasi bisnis, dan negosiasi resmi.',
        accentColor: '#A78BFA',
      },
      {
        id: 'casual-buddy',
        name: 'Teman Santai',
        emoji: '😎',
        style: 'Ramah, santai & slang sehari-hari',
        description: 'Cocok untuk obrolan ringan, hobi, film, dan idiom alami.',
        accentColor: '#4EFA8B',
      },
      {
        id: 'barista',
        name: 'Barista Kopi',
        emoji: '☕',
        style: 'Hangat, cepat & berorientasi layanan',
        description: 'Latihan memesan makanan, obrolan perjalanan, dan respons cepat.',
        accentColor: '#FACC15',
      },
      {
        id: 'tech-lead',
        name: 'Tech Lead',
        emoji: '💻',
        style: 'Jelas, analitis & kolaboratif',
        description: 'Diskusi desain sistem, standup, code review, dan karier teknologi.',
        accentColor: '#38BDF8',
      },
    ];
  }

  return [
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
}

export function getTopics(lang: Lang): TopicPreset[] {
  if (lang === 'id') {
    return [
      { id: 'job-interview', title: 'Wawancara Kerja', category: 'Karier', emoji: '💼' },
      { id: 'travel', title: 'Bandara & Perjalanan', category: 'Gaya Hidup', emoji: '✈️' },
      { id: 'coffee-order', title: 'Memesan Kopi', category: 'Harian', emoji: '☕' },
      { id: 'daily-standup', title: 'Daily Tech Standup', category: 'Kerja', emoji: '🚀' },
      { id: 'restaurant', title: 'Makan di Restoran', category: 'Harian', emoji: '🍽️' },
      { id: 'small-talk', title: 'Rencana Akhir Pekan', category: 'Sosial', emoji: '🎉' },
    ];
  }

  return [
    { id: 'job-interview', title: 'Job Interview', category: 'Career', emoji: '💼' },
    { id: 'travel', title: 'Airport & Travel', category: 'Lifestyle', emoji: '✈️' },
    { id: 'coffee-order', title: 'Ordering Coffee', category: 'Daily', emoji: '☕' },
    { id: 'daily-standup', title: 'Daily Tech Standup', category: 'Work', emoji: '🚀' },
    { id: 'restaurant', title: 'Dining Out', category: 'Daily', emoji: '🍽️' },
    { id: 'small-talk', title: 'Weekend Plans', category: 'Social', emoji: '🎉' },
  ];
}

export const DEFAULT_PERSONAS: Persona[] = getPersonas('en');
export const DEFAULT_TOPICS: TopicPreset[] = getTopics('en');
