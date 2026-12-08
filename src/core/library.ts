// Built-in patterns (art coordinates, horizontal orientation: height = base strings).
import type { Difficulty, Motif } from './types';
import { fromAscii } from './gridops';

export interface LibraryItem {
  id: string;
  name: { en: string; fa: string };
  desc: { en: string; fa: string };
  difficulty: Difficulty;
  category: 'practice' | 'nature' | 'symbols' | 'text' | 'cute';
  motif: Motif;
  layout: 'single' | 'repeat';
  repeatGap: number;
}

const A = (rows: string[], map: Record<string, number>, palette: string[]) => fromAscii(rows, map, palette, 0);

function procedural(w: number, h: number, palette: string[], f: (x: number, y: number) => number): Motif {
  const cells: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cells.push(f(x + 0.5, y + 0.5));
  return { w, h, cells, palette, bg: 0 };
}

const textMotif = (word: string, h: number, fg: string, bg: string): Motif => {
  const font: Record<string, string[]> = {
    L: ['#...', '#...', '#...', '#...', '####'],
    O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
    V: ['#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
    E: ['###', '#..', '##.', '#..', '###'],
    H: ['#..#', '#..#', '####', '#..#', '#..#'],
    I: ['###', '.#.', '.#.', '.#.', '###'],
    S: ['.###', '#...', '.##.', '...#', '###.'],
    U: ['#..#', '#..#', '#..#', '#..#', '.##.'],
    N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  };
  const glyphs = word.split('').map((c) => font[c]);
  const top = Math.floor((h - 5) / 2);
  const rows: string[] = Array.from({ length: h }, () => '.');
  for (let y = 0; y < h; y++) {
    let s = '.';
    glyphs.forEach((g) => {
      const gy = y - top;
      s += gy >= 0 && gy < 5 ? g[gy] : '.'.repeat(g[0].length);
      s += '.';
    });
    rows[y] = s + '.';
  }
  return A(rows, { '#': 1 }, [bg, fg]);
};

export const LIBRARY: LibraryItem[] = [
  {
    id: 'practice-stripes',
    name: { en: 'Colour blocks (practice)', fa: 'بلوک‌های رنگی (تمرین)' },
    desc: { en: 'Each row uses one colour only. Perfect first alpha: learn F and B rows and the edge knots.', fa: 'هر ردیف فقط یک رنگ دارد. بهترین تمرین اول آلفا: ردیف‌های F و B و گره‌های لبه را یاد می‌گیرید.' },
    difficulty: 'beginner',
    category: 'practice',
    motif: A(Array(8).fill('aaabbbaaabbb'), { a: 0, b: 1 }, ['#f3ead8', '#e8673c']),
    layout: 'repeat',
    repeatGap: 0,
  },
  {
    id: 'practice-checker',
    name: { en: 'Checkerboard (practice)', fa: 'شطرنجی (تمرین)' },
    desc: { en: 'Regular colour switches inside a row. Great to practise picking up the right thread.', fa: 'تعویض رنگ منظم داخل ردیف. برای تمرین برداشتن نخ درست عالی است.' },
    difficulty: 'beginner',
    category: 'practice',
    motif: A(['aabbaabb', 'aabbaabb', 'bbaabbaa', 'bbaabbaa', 'aabbaabb', 'aabbaabb', 'bbaabbaa', 'bbaabbaa'], { a: 0, b: 1 }, ['#f3ead8', '#1f7a73']),
    layout: 'repeat',
    repeatGap: 0,
  },
  {
    id: 'mini-heart',
    name: { en: 'Mini hearts', fa: 'قلب‌های کوچک' },
    desc: { en: 'A tiny two-colour motif on 7 base strings.', fa: 'یک نقش دو رنگ کوچک روی ۷ نخ پایه.' },
    difficulty: 'beginner',
    category: 'cute',
    motif: A(['.......', '.##.##.', '.#####.', '.#####.', '..###..', '...#...', '.......'], { '#': 1 }, ['#f7c6cf', '#d7262e']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'zigzag',
    name: { en: 'Zigzag', fa: 'زیگزاگ' },
    desc: { en: 'A chevron look made with the alpha technique.', fa: 'ظاهر شورون (هفتی) با تکنیک آلفا.' },
    difficulty: 'beginner',
    category: 'practice',
    motif: A(['##..........##', '.##........##.', '..##......##..', '...##....##...', '....##..##....', '.....####.....', '......##......', '..............'], { '#': 1 }, ['#fff3a6', '#2f7fc1']),
    layout: 'repeat',
    repeatGap: 0,
  },
  {
    id: 'crescent-moon',
    name: { en: 'Crescent moon & stars', fa: 'هلال ماه و ستاره‌ها' },
    desc: { en: 'The classic Knotly night-sky motif.', fa: 'نقش کلاسیک آسمان شب Knotly.' },
    difficulty: 'intermediate',
    category: 'nature',
    motif: A(
      ['................', '......####......', '....####........', '...###.......*..', '..###.......***.', '..###........*..', '..###...........', '..###....*......', '..###...***.....', '...###...*......', '....####........', '......####......', '................'],
      { '#': 1, '*': 2 },
      ['#1f3f7a', '#f3ead8', '#f6d13a'],
    ),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'heart',
    name: { en: 'Big heart', fa: 'قلب بزرگ' },
    desc: { en: 'A bold heart on 9 base strings.', fa: 'یک قلب پررنگ روی ۹ نخ پایه.' },
    difficulty: 'beginner',
    category: 'cute',
    motif: A(['.........', '..##.##..', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '....#....', '.........'], { '#': 1 }, ['#ffffff', '#e0457b']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'love',
    name: { en: 'LOVE lettering', fa: 'نوشته LOVE' },
    desc: { en: 'Pixel font letters. Single centred motif.', fa: 'حروف پیکسلی. یک نقش وسط‌چین.' },
    difficulty: 'intermediate',
    category: 'text',
    motif: textMotif('LOVE', 9, '#8c1c2b', '#f7c6cf'),
    layout: 'single',
    repeatGap: 0,
  },
  {
    id: 'mushroom',
    name: { en: 'Toadstool', fa: 'قارچ خال‌خالی' },
    desc: { en: 'Four colours with small white spots.', fa: 'چهار رنگ با خال‌های سفید کوچک.' },
    difficulty: 'intermediate',
    category: 'nature',
    motif: A(['............', '...RRRRRR...', '..RRwwRRRR..', '.RRRwwRRwwR.', '.RRRRRRRwwR.', '.RwwRRRRRRR.', '.RwwRRRRRRR.', '..RRRRRRRR..', '....ssss....', '....ssss....', '....ssss....', '............'], { R: 1, w: 2, s: 3 }, ['#bfe0f2', '#d7262e', '#ffffff', '#e8d3b0']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'star',
    name: { en: 'Shining star', fa: 'ستاره درخشان' },
    desc: { en: 'Two colours, sharp points.', fa: 'دو رنگ با نوک‌های تیز.' },
    difficulty: 'intermediate',
    category: 'symbols',
    motif: A(['.....#.....', '.....#.....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.###...###.', '.##.....##.', '...........'], { '#': 1 }, ['#1f3f7a', '#f6d13a']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'smiley',
    name: { en: 'Smiley', fa: 'شکلک خندان' },
    desc: { en: 'Round face with eyes and smile.', fa: 'صورت گرد با چشم و لبخند.' },
    difficulty: 'intermediate',
    category: 'cute',
    motif: A(['....yyyy....', '..yyyyyyyy..', '.yyyyyyyyyy.', '.yyykyykyyy.', 'yyyykyykyyyy', 'yyyyyyyyyyyy', 'yykyyyyyykyy', 'yyykyyyykyyy', '.yyykkkkyyy.', '.yyyyyyyyyy.', '..yyyyyyyy..', '....yyyy....'], { y: 1, k: 2 }, ['#43b7a8', '#f6d13a', '#2b2220']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'cat',
    name: { en: 'Black cat', fa: 'گربه سیاه' },
    desc: { en: 'Pointy ears, green eyes and a pink nose.', fa: 'گوش‌های تیز، چشم سبز و بینی صورتی.' },
    difficulty: 'advanced',
    category: 'cute',
    motif: A(['.............', '.k.........k.', '.kk.......kk.', '.kkk.....kkk.', '.kkkkkkkkkkk.', '.kkkkkkkkkkk.', '.kkgkkkkkgkk.', '.kkgkkkkkgkk.', '.kkkkkpkkkkk.', '.kkkkkkkkkkk.', '..kkkkkkkkk..', '...kkkkkkk...', '.............'], { k: 1, g: 2, p: 3 }, ['#f6d13a', '#111111', '#86c35a', '#ef8fa8']),
    layout: 'repeat',
    repeatGap: 2,
  },
  {
    id: 'evil-eye',
    name: { en: 'Evil eye', fa: 'چشم نظر' },
    desc: { en: 'Concentric rings in four colours.', fa: 'حلقه‌های هم‌مرکز در چهار رنگ.' },
    difficulty: 'advanced',
    category: 'symbols',
    motif: procedural(13, 11, ['#ffffff', '#1f3f7a', '#6fb7e0', '#111111'], (x, y) => {
      const dx = (x - 6.5) / 1.2, dy = y - 5.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      return r < 1.4 ? 3 : r < 2.9 ? 2 : r < 3.9 ? 0 : r < 5.2 ? 1 : 0;
    }),
    layout: 'repeat',
    repeatGap: 1,
  },
  {
    id: 'flower',
    name: { en: 'Daisy', fa: 'گل مینا' },
    desc: { en: 'Petals around a sunny centre.', fa: 'گلبرگ‌ها دور یک مرکز زرد.' },
    difficulty: 'intermediate',
    category: 'nature',
    motif: procedural(11, 11, ['#3f8f45', '#ffffff', '#f6d13a'], (x, y) => {
      const dx = x - 5.5, dy = y - 5.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r < 1.7) return 2;
      const a = Math.atan2(dy, dx);
      const petal = 3.2 + 1.6 * Math.cos(6 * a);
      return r < petal && r < 5 ? 1 : 0;
    }),
    layout: 'repeat',
    repeatGap: 1,
  },
  {
    id: 'rainbow',
    name: { en: 'Rainbow', fa: 'رنگین‌کمان' },
    desc: { en: 'Six colours stacked in arcs. A real colour-change workout.', fa: 'شش رنگ در کمان‌های روی هم. تمرین جدی تعویض رنگ.' },
    difficulty: 'advanced',
    category: 'nature',
    motif: procedural(20, 12, ['#bfe0f2', '#d7262e', '#f28c28', '#f6d13a', '#3f8f45', '#2f7fc1', '#8a5cb8'], (x, y) => {
      const dx = x - 10, dy = y - 11.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      const band = Math.floor(9.8 - r);
      return r <= 9.8 && band >= 0 && band < 6 ? band + 1 : 0;
    }),
    layout: 'single',
    repeatGap: 0,
  },
];
