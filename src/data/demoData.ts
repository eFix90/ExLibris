import type { Book, FriendProfile, ShelfCustomization, UserProfile } from '../types/models';
import { generateProceduralSpine } from '../utils/spineGenerator';

export const DEFAULT_SHELF_CUSTOMIZATION: ShelfCustomization = {
  shelfType: 'classic',
  material: 'oak',
  wallStyle: 'plaster',
  showFairyLights: true,
  showBookends: true,
  spineDirection: 'bottom-up',
  decorations: [
    { id: 'dec-1', kind: 'pothos', shelfRow: 0, position: 'left' },
    { id: 'dec-2', kind: 'candle', shelfRow: 0, position: 'right' },
    { id: 'dec-3', kind: 'cat', shelfRow: 1, position: 'right' },
  ],
};

export function createInitialUserProfile(): UserProfile {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return {
    uid: `local-${Date.now()}`,
    displayName: 'Bücherfreund',
    bio: 'Sammelt Geschichten, Kaffee & schöne Buchrücken.',
    userCode: `EXL-${suffix}`,
    avatarEmoji: '📚',
    avatarColor: '#FFDBCD',
    isPublicProfile: true,
    readingGoalPerYear: 24,
    shelfCustomization: DEFAULT_SHELF_CUSTOMIZATION,
  };
}

function makeBook(
  id: string,
  isbn: string,
  title: string,
  authors: string[],
  pageCount: number,
  publishedYear: string,
  publisher: string,
  categories: string[],
  description: string,
  readingStatus: Book['readingStatus'],
  readingProgress: number,
  rating: number,
  shelfName: string,
  spineOverride?: Partial<Book['spine']>
): Book {
  const baseSpine = generateProceduralSpine(`${isbn}-${title}`, pageCount, categories);
  return {
    id,
    isbn,
    title,
    authors,
    pageCount,
    publishedYear,
    publisher,
    categories,
    description,
    descriptionSource: 'ExLibris Demo',
    coverUrl: `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
    readingStatus,
    readingProgress,
    rating,
    notes: '',
    shelfName,
    isPrivate: false,
    addedAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString(),
    spine: { ...baseSpine, ...spineOverride },
  };
}

export const INITIAL_STARTER_BOOKS: Book[] = [
  makeBook(
    'starter-1',
    '9783522176842',
    'Die unendliche Geschichte',
    ['Michael Ende'],
    480,
    '1979',
    'Thienemann',
    ['Fantasy', 'Klassiker'],
    'Bastian Balthasar Bux entdeckt in einem Antiquariat ein geheimnisvolles Buch, das ihn direkt in das bedrohte Reich Phantásien zieht.',
    'finished',
    100,
    5,
    'Lieblingsbücher',
    { backgroundColor: '#7A2E2E', accentColor: '#E9C46A', textColor: '#FFF7EB', texture: 'leather', goldBands: true, badge: 'star' }
  ),
  makeBook(
    'starter-2',
    '9783257228007',
    'Der Schatten des Windes',
    ['Carlos Ruiz Zafón'],
    568,
    '2001',
    'Suhrkamp',
    ['Roman', 'Mystery'],
    'Im Barcelona des Jahres 1945 bringt ein Antiquar seinen Sohn Daniel zum geheimen Friedhof der vergessenen Bücher.',
    'finished',
    100,
    5,
    'Lieblingsbücher',
    { backgroundColor: '#243B4A', accentColor: '#D8B46E', textColor: '#F6F3EC', texture: 'linen', goldBands: true }
  ),
  makeBook(
    'starter-3',
    '9783453317161',
    'Der Name des Windes',
    ['Patrick Rothfuss'],
    864,
    '2007',
    'Hobbit Presse',
    ['Fantasy'],
    'Kvothe erzählt einem Chronisten die wahre Geschichte seines Lebens – von einer fahrenden Künstlertruppe über die Universität bis zu den Mythen seiner Welt.',
    'reading',
    64,
    5,
    'Fantasy',
    { backgroundColor: '#3B5249', accentColor: '#E6C27A', textColor: '#F5F7F2', texture: 'vintage', goldBands: true, badge: 'bookmark' }
  ),
  makeBook(
    'starter-4',
    '9783423142908',
    'Die Bücherdiebin',
    ['Markus Zusak'],
    592,
    '2005',
    'Blanvalet',
    ['Roman', 'Geschichte'],
    'Erzählt aus der Sicht des Todes begleitet der Roman die junge Liesel Meminger, die im Deutschland der 1940er-Jahre Trost in gestohlenen Büchern findet.',
    'finished',
    100,
    5,
    'Lieblingsbücher',
    { backgroundColor: '#5B4636', accentColor: '#F2CC8F', textColor: '#FAF3EA', texture: 'matte' }
  ),
  makeBook(
    'starter-5',
    '9783446246461',
    'Eine kurze Geschichte der Menschheit',
    ['Yuval Noah Harari'],
    528,
    '2011',
    'DVA',
    ['Sachbuch', 'Geschichte'],
    'Wie konnte der Homo sapiens zur prägenden Kraft auf der Erde werden? Ein fesselnder Streifzug durch 70.000 Jahre Menschheitsgeschichte.',
    'reading',
    35,
    4,
    'Sachbücher',
    { backgroundColor: '#C26D4A', accentColor: '#FFF3E0', textColor: '#FFF9F4', texture: 'glossy', font: 'sans' }
  ),
  makeBook(
    'starter-6',
    '9783551551672',
    'Harry Potter und der Stein der Weisen',
    ['J. K. Rowling'],
    336,
    '1997',
    'Carlsen',
    ['Fantasy'],
    'An seinem elften Geburtstag erfährt Harry Potter, dass er ein Zauberer ist und einen Platz an der Hogwarts-Schule für Hexerei und Zauberei erhält.',
    'finished',
    100,
    5,
    'Fantasy',
    { backgroundColor: '#2B3A67', accentColor: '#F4C95D', textColor: '#FFFDF7', texture: 'linen', badge: 'heart' }
  ),
  makeBook(
    'starter-7',
    '9783499267031',
    'Der Marsianer',
    ['Andy Weir'],
    512,
    '2014',
    'Heyne',
    ['Science-Fiction'],
    'Nach einem Sandsturm auf dem Mars wird Astronaut Mark Watney für tot gehalten und zurückgelassen. Mit Humor und Wissenschaft kämpft er ums Überleben.',
    'unread',
    0,
    0,
    'Sci-Fi',
    { backgroundColor: '#B54B34', accentColor: '#F9E4C8', textColor: '#FFF7F0', texture: 'glossy', font: 'sans' }
  ),
  makeBook(
    'starter-8',
    '9783150000014',
    'Faust',
    ['Johann Wolfgang von Goethe'],
    160,
    '1808',
    'Reclam',
    ['Klassiker'],
    'Der Gelehrte Heinrich Faust schließt einen Pakt mit Mephistopheles auf der Suche nach tiefer Erkenntnis und dem wahren Lebensglück.',
    'finished',
    100,
    4,
    'Klassiker',
    { backgroundColor: '#E5B82E', accentColor: '#231A14', textColor: '#1E1610', texture: 'matte', font: 'serif', heightFactor: 0.86 }
  ),
];

export const DEMO_FRIENDS_DIRECTORY: FriendProfile[] = [
  {
    uid: 'demo-luna',
    displayName: 'Luna Bergmann',
    bio: 'Fantasy, Tee & Mitternachts-Leserunden ✨',
    userCode: 'EXL-LUNA',
    avatarEmoji: '🌙',
    avatarColor: '#DCE7FF',
    status: 'accepted',
    isDemo: true,
    shelfCustomization: {
      shelfType: 'cozy',
      material: 'walnut',
      wallStyle: 'starry',
      showFairyLights: true,
      showBookends: true,
      spineDirection: 'bottom-up',
      decorations: [
        { id: 'fl-1', kind: 'lamp', shelfRow: 0, position: 'left' },
        { id: 'fl-2', kind: 'cat', shelfRow: 0, position: 'right' },
      ],
    },
    books: [
      makeBook('luna-1', '9783608939811', 'Der Herr der Ringe', ['J. R. R. Tolkien'], 1248, '1954', 'Klett-Cotta', ['Fantasy'], 'Frodo Beutlin bricht auf, um den Einen Ring in den Feuern des Schicksalsbergs zu vernichten.', 'finished', 100, 5, 'Fantasy', { backgroundColor: '#1F3B2C', accentColor: '#E9C46A', textColor: '#F7F3E3', texture: 'leather', goldBands: true, badge: 'star' }),
      makeBook('luna-2', '9783423219778', 'Circe', ['Madeline Miller'], 432, '2018', 'Eisele', ['Fantasy', 'Mythologie'], 'Die Tochter des Sonnengottes Helios entdeckt ihre eigene Magie auf einer einsamen Insel.', 'finished', 100, 5, 'Mythologie', { backgroundColor: '#9E4735', accentColor: '#F3D299', textColor: '#FFF7EC', texture: 'linen', goldBands: true }),
      makeBook('luna-3', '9783442718191', 'Piranesi', ['Susanna Clarke'], 272, '2020', 'Blessing', ['Fantasy', 'Mystery'], 'Piranesi lebt im Haus – einem unendlichen Labyrinth aus Hallen, Statuen und einem inneren Ozean.', 'reading', 52, 5, 'Fantasy', { backgroundColor: '#3D5467', accentColor: '#E6E2D6', textColor: '#F6F7F9', texture: 'matte' }),
      makeBook('luna-4', '9783492705196', 'Die Mitternachtsbibliothek', ['Matt Haig'], 320, '2020', 'Droemer', ['Roman'], 'Zwischen Leben und Tod liegt eine Bibliothek, in der jedes Buch ein anderes Leben zeigt.', 'finished', 100, 4, 'Romane', { backgroundColor: '#1B2845', accentColor: '#F5CB5C', textColor: '#EEF2FF', texture: 'vintage', goldBands: true }),
      makeBook('luna-5', '9783551584212', 'Das unsichtbare Leben der Addie LaRue', ['V. E. Schwab'], 592, '2020', 'Fischer Tor', ['Fantasy'], 'Addie schließt einen Pakt für Unsterblichkeit – doch niemand kann sich an sie erinnern, bis sie einem Buchhändler begegnet.', 'finished', 100, 5, 'Fantasy', { backgroundColor: '#2B2129', accentColor: '#E0B589', textColor: '#FAF2EB', texture: 'leather', goldBands: true }),
    ],
  },
  {
    uid: 'demo-milo',
    displayName: 'Milo Lindner',
    bio: 'Sci-Fi, Architektur & Sachbücher 🪴',
    userCode: 'EXL-MILO',
    avatarEmoji: '🌿',
    avatarColor: '#D8ECE3',
    status: 'accepted',
    isDemo: true,
    shelfCustomization: {
      shelfType: 'classic',
      material: 'sage',
      wallStyle: 'botanical',
      showFairyLights: false,
      showBookends: true,
      spineDirection: 'bottom-up',
      decorations: [
        { id: 'fm-1', kind: 'monstera', shelfRow: 0, position: 'left' },
        { id: 'fm-2', kind: 'mug', shelfRow: 0, position: 'right' },
      ],
    },
    books: [
      makeBook('milo-1', '9783453317178', 'Dune – Der Wüstenplanet', ['Frank Herbert'], 800, '1965', 'Heyne', ['Science-Fiction'], 'Auf dem Wüstenplaneten Arrakis ringen Adelshäuser um das wertvollste Gut des Universums.', 'finished', 100, 5, 'Sci-Fi', { backgroundColor: '#C57B41', accentColor: '#2A1B0E', textColor: '#211308', texture: 'matte', font: 'display' }),
      makeBook('milo-2', '9783453317765', 'Die drei Sonnen', ['Cixin Liu'], 592, '2008', 'Heyne', ['Science-Fiction'], 'Ein geheimes Signal ins All löst den Kontakt mit einer fremden Zivilisation in einem instabilen Dreisternsystem aus.', 'finished', 100, 5, 'Sci-Fi', { backgroundColor: '#1E2A38', accentColor: '#E76F51', textColor: '#F4F7FA', texture: 'glossy', font: 'sans' }),
      makeBook('milo-3', '9783453321342', 'Der Astronaut', ['Andy Weir'], 560, '2021', 'Heyne', ['Science-Fiction'], 'Ryland Grace erwacht allein an Bord eines Raumschiffs – mit einer Mission, die die Erde retten soll.', 'reading', 78, 5, 'Sci-Fi', { backgroundColor: '#364958', accentColor: '#F2C14E', textColor: '#F8FAFC', texture: 'glossy', font: 'sans' }),
      makeBook('milo-4', '9783442159055', 'Atomic Habits – Die 1%-Methode', ['James Clear'], 368, '2018', 'Goldmann', ['Sachbuch'], 'Wie winzige tägliche Gewohnheiten langfristig große Veränderungen bewirken.', 'finished', 100, 4, 'Sachbücher', { backgroundColor: '#E8DFCA', accentColor: '#2F4858', textColor: '#1C2833', texture: 'matte', font: 'sans' }),
    ],
  },
  {
    uid: 'demo-nora',
    displayName: 'Nora Stein',
    bio: 'Klassiker-Sammlerin & Buchhandlungsliebe 🕯️',
    userCode: 'EXL-NORA',
    avatarEmoji: '🕯️',
    avatarColor: '#FBE8BD',
    status: 'accepted',
    isDemo: true,
    shelfCustomization: {
      shelfType: 'classic',
      material: 'terracotta',
      wallStyle: 'linen',
      showFairyLights: true,
      showBookends: true,
      spineDirection: 'bottom-up',
      decorations: [
        { id: 'fn-1', kind: 'hourglass', shelfRow: 0, position: 'left' },
        { id: 'fn-2', kind: 'globe', shelfRow: 0, position: 'right' },
      ],
    },
    books: [
      makeBook('nora-1', '9783458317425', 'Stolz und Vorurteil', ['Jane Austen'], 448, '1813', 'Insel', ['Klassiker', 'Roman'], 'Elizabeth Bennet und Mr. Darcy überwinden gesellschaftliche Erwartungen und eigene Vorurteile.', 'finished', 100, 5, 'Klassiker', { backgroundColor: '#7A4964', accentColor: '#F7D6E0', textColor: '#FFF5F8', texture: 'linen', goldBands: true }),
      makeBook('nora-2', '9783596900015', '1984', ['George Orwell'], 384, '1949', 'Fischer', ['Klassiker', 'Dystopie'], 'Winston Smith lebt unter der totalen Überwachung von Big Brother und beginnt heimlich zu zweifeln.', 'finished', 100, 5, 'Klassiker', { backgroundColor: '#2B2B2B', accentColor: '#D9534F', textColor: '#F5F5F5', texture: 'matte', font: 'sans' }),
      makeBook('nora-3', '9783518368541', 'Siddhartha', ['Hermann Hesse'], 144, '1922', 'Suhrkamp', ['Klassiker'], 'Eine poetische Reise auf der Suche nach innerem Frieden und eigener Erkenntnis.', 'finished', 100, 5, 'Klassiker', { backgroundColor: '#D6A44B', accentColor: '#3B2814', textColor: '#241709', texture: 'vintage', heightFactor: 0.9 }),
    ],
  },
];

const STRESS_ADJECTIVES = [
  'Geheimnis', 'Chronik', 'Schatten', 'Licht', 'Garten', 'Labyrinth', 'Reise', 'Erbe',
  'Stimme', 'Insel', 'Nacht', 'Winter', 'Sommer', 'Archiv', 'Bibliothek', 'Kompass',
];
const STRESS_NOUNS = [
  'der Sterne', 'des Windes', 'der Zeit', 'von Nebelheim', 'am Meer', 'der Bücher',
  'des Nordens', 'der Stille', 'der Träume', 'von Avalon', 'des Phönix', 'der Karten',
];
const STRESS_AUTHORS = [
  'Clara Lindholm', 'Jonas Weber', 'Hannah Falk', 'Lukas Berg', 'Elena Varga',
  'Maximilian Frost', 'Sofia Moretti', 'David Kästner', 'Amelie Roth', 'Noah Sterling',
];
const STRESS_SHELVES = ['Fantasy', 'Romane', 'Sachbücher', 'Klassiker', 'Sci-Fi', 'Krimis'];

/**
 * Generates N synthetic books so the user can test the Library Wall with 500+ books smoothly
 */
export function generateStressTestBooks(count = 500): Book[] {
  const result: Book[] = [];
  for (let i = 0; i < count; i++) {
    const adj = STRESS_ADJECTIVES[i % STRESS_ADJECTIVES.length];
    const noun = STRESS_NOUNS[Math.floor(i / STRESS_ADJECTIVES.length) % STRESS_NOUNS.length];
    const author = STRESS_AUTHORS[(i * 3) % STRESS_AUTHORS.length];
    const shelf = STRESS_SHELVES[i % STRESS_SHELVES.length];
    const pages = 140 + ((i * 73) % 720);
    const isbn = `978300${String(1000000 + i).slice(0, 7)}`;
    const statusPool: Book['readingStatus'][] = ['finished', 'unread', 'reading', 'wishlist'];
    const status = statusPool[i % statusPool.length];
    result.push(
      makeBook(
        `stress-${i}`,
        isbn,
        `${adj} ${noun} #${i + 1}`,
        [author],
        pages,
        String(1985 + (i % 41)),
        'ExLibris Edition',
        [shelf],
        'Beispielbuch aus dem 500-Bücher-Stresstest für große Bibliothekswände.',
        status,
        status === 'finished' ? 100 : status === 'reading' ? 45 : 0,
        status === 'finished' ? 3 + (i % 3) : 0,
        shelf
      )
    );
  }
  return result;
}
