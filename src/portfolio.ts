// Finished upholstery work for the portfolio, best first. Photos are built by
// scripts/build-portfolio.mjs into public/photos/portfolio/ (width/height = largest file).
export type WorkPhoto = { name: string; width: number; height: number; alt: string }
export type Work = { title: string; text: string; after: WorkPhoto; before?: WorkPhoto & { label: string } }

const p = (name: string, width: number, height: number, alt: string): WorkPhoto => ({ name: `portfolio/${name}`, width, height, alt })

export const WORKS: Work[] = [
  {
    title: 'Sofa mit Knopfheftung',
    text: 'Neu aufgepolstert, mit Knopfheftung und hellblauem Samtbezug.',
    after: p('sofa-knopfheftung', 1148, 766, 'Antikes Sofa mit geschnitztem Holzrahmen, neu gepolstert und mit hellblauem Samt bezogen'),
    before: { ...p('sofa-knopfheftung-vorher', 802, 720, 'Dasselbe Sofa während der Arbeit: neuer Schaumstoff auf der Sitzfläche, Rücken mit altem Bezug'), label: 'In Arbeit' },
  },
  {
    title: 'Sessel mit Wiener Geflecht',
    text: 'Neu bezogen in Terrakotta, mit passendem Kissen.',
    after: p('sessel-geflecht', 770, 1470, 'Hoher Holzsessel mit Wiener Geflecht, neu bezogen in Terrakotta mit passendem Kissen'),
    before: { ...p('sessel-geflecht-vorher', 763, 1548, 'Derselbe Sessel vorher mit grauem Bezug'), label: 'Vorher' },
  },
  {
    title: 'Cocktailsessel',
    text: 'Grafisches Muster in Gold, Keder und Kissen in Petrol.',
    after: p('cocktailsessel', 768, 1104, 'Cocktailsessel im Stil der 50er-Jahre mit goldenem Rautenmuster, Keder und Kissen in Petrol'),
    before: { ...p('cocktailsessel-vorher', 770, 784, 'Derselbe Cocktailsessel vorher mit zerschlissenem Streifenbezug'), label: 'Vorher' },
  },
  {
    title: 'Schalensessel',
    text: 'Neu gepolstert und bezogen mit feinem Muster in Rosé.',
    after: p('schalensessel', 770, 1143, 'Schalensessel mit rundem Rücken, neu bezogen mit feinem Muster in Rosé'),
    before: { ...p('schalensessel-vorher', 770, 1147, 'Derselbe Schalensessel vorher mit senfgelbem Samtbezug'), label: 'Vorher' },
  },
  {
    title: 'Biedermeier-Sofa',
    text: 'Klassischer Streifenstoff, passend zur Epoche.',
    after: p('biedermeier-sofa', 1232, 1001, 'Biedermeier-Sofa aus Nussbaum, neu bezogen mit Streifenstoff und passendem Kissen'),
  },
  {
    title: 'Sessel mit Knopfheftung',
    text: 'Knopfheftung erneuert, Bezug mit Streublumen.',
    after: p('knopfsessel', 739, 1000, 'Sessel mit Knopfheftung im Rücken, neu bezogen mit Streublumen-Stoff'),
    before: { ...p('knopfsessel-vorher', 749, 1087, 'Derselbe Sessel vorher mit zerrissenem Blumenbezug'), label: 'Vorher' },
  },
  {
    title: 'Ohrensessel',
    text: 'Neu bezogen in Grau mit feinem Punktmuster.',
    after: p('ohrensessel', 770, 1397, 'Ohrensessel mit Kirschholzrahmen, neu bezogen in Grau mit feinem Punktmuster'),
    before: { ...p('ohrensessel-vorher', 762, 1326, 'Derselbe Ohrensessel vorher mit blauem Bezug'), label: 'Vorher' },
  },
  {
    title: 'Armlehnstühle',
    text: 'Ein Paar Stilmöbel, neu bezogen mit Damast-Muster.',
    after: p('armlehnstuehle', 770, 1180, 'Zwei Armlehnstühle im Barockstil, neu bezogen mit dunkelblauem Damast-Muster'),
    before: { ...p('armlehnstuehle-vorher', 694, 882, 'Einer der Armlehnstühle vorher mit petrolfarbenem Bezug'), label: 'Vorher' },
  },
  {
    title: 'Ecksofa mit Hocker',
    text: 'Komplett neu bezogen in grauem Strukturstoff.',
    after: p('ecksofa', 1156, 866, 'Großes Ecksofa mit Hocker, neu bezogen in grauem Strukturstoff'),
  },
]
