// Main categories and their subcategories. `icon` names a doodle in components/Doodles.jsx.
export const CATEGORIES = [
  { id: 'science', name: 'Science', icon: 'flask', subs: [
    { id: 'space', name: 'Space' },
    { id: 'biology', name: 'Biology' },
    { id: 'chemphys', name: 'Chem & physics' }
  ] },
  { id: 'geography', name: 'Geography', icon: 'globe', subs: [
    { id: 'capitals', name: 'Capitals' },
    { id: 'landmarks', name: 'Landmarks' },
    { id: 'nature', name: 'Rivers & peaks' }
  ] },
  { id: 'history', name: 'History', icon: 'scroll', subs: [
    { id: 'ancient', name: 'Ancient' },
    { id: 'modern', name: '20th century' },
    { id: 'inventions', name: 'Inventions' }
  ] },
  { id: 'arts', name: 'Arts', icon: 'palette', subs: [
    { id: 'literature', name: 'Literature' },
    { id: 'music', name: 'Music' },
    { id: 'art', name: 'Painting' }
  ] },
  { id: 'sports', name: 'Sports & games', icon: 'ball', subs: [
    { id: 'olympics', name: 'Olympics' },
    { id: 'ballsports', name: 'Ball sports' },
    { id: 'tabletop', name: 'Board games' }
  ] }
];

export const SUB_TO_CAT = Object.fromEntries(
  CATEGORIES.flatMap(c => c.subs.map(s => [s.id, c.id]))
);

export const catName = id => CATEGORIES.find(c => c.id === id)?.name ?? 'All';
export const subName = id =>
  CATEGORIES.flatMap(c => c.subs).find(s => s.id === id)?.name ?? '';
