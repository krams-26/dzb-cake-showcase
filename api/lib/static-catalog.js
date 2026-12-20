/**
 * Catalogue public servi par les Serverless Functions (déploiement sans base MySQL).
 * Même forme que l’API Express (camelCase). Aucune donnée sensible ici.
 */
export const CATEGORIES = [
  { id: 'cat_wedding', nameFr: 'Mariage', nameEn: 'Wedding', nameKr: 'Ubukwe' },
  { id: 'cat_birthday', nameFr: 'Anniversaire', nameEn: 'Birthday', nameKr: 'Isabukuru' },
  { id: 'cat_pastry', nameFr: 'Pâtisserie', nameEn: 'Pastry', nameKr: 'Ibikozwe' },
  { id: 'cat_custom', nameFr: 'Personnalisé', nameEn: 'Custom', nameKr: 'Vyihariye' },
]

export const CAKES = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    categoryId: 'cat_wedding',
    nameFr: 'Gâteau de mariage trois étages',
    nameEn: 'Three-tier wedding cake',
    nameKr: "Igisuguti c'ubukwe c'ibice bitatu",
    descriptionFr:
      'Génoise vanille, crème au beurre légère, roses fraîches et eucalyptus. Composé sur mesure pour votre réception.',
    descriptionEn:
      'Vanilla sponge, light buttercream, fresh roses and eucalyptus. Composed to measure for your reception.',
    descriptionKr: 'Vanille, cream yoroshe, amababa mashasha n’ibiti.',
    price: 850000,
    imageUrl: '/images/cake-wedding.webp',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    categoryId: 'cat_birthday',
    nameFr: 'Layer cake chocolat noir',
    nameEn: 'Dark chocolate layer cake',
    nameKr: "Igisuguti c'ishokola",
    descriptionFr:
      'Trois génoises cacao, ganache chocolat noir 70 %, éclats de chocolat et framboises fraîches.',
    descriptionEn:
      'Three cocoa sponges, 70% dark chocolate ganache, chocolate shards and fresh raspberries.',
    descriptionKr: 'Shokola yirabura, ganache n’imbuto z’umutuku.',
    price: 120000,
    imageUrl: '/images/cake-chocolate.webp',
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    categoryId: 'cat_pastry',
    nameFr: 'Tarte aux fruits rouges',
    nameEn: 'Red berry tart',
    nameKr: 'Tarte y’imbuto zitukura',
    descriptionFr:
      'Pâte sablée pur beurre, crème pâtissière à la vanille, fraises, framboises et groseilles glacées.',
    descriptionEn:
      'All-butter shortcrust, vanilla pastry cream, glazed strawberries, raspberries and redcurrants.',
    descriptionKr: 'Ifarishi y’amavuta, crème ya vanille n’imbuto zitukura.',
    price: 45000,
    imageUrl: '/images/cake-berry.webp',
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    categoryId: 'cat_birthday',
    nameFr: 'Gâteau vanille & fleurs comestibles',
    nameEn: 'Vanilla cake with edible flowers',
    nameKr: "Igisuguti ca vanille n'amababa",
    descriptionFr:
      'Biscuit vanille de Madagascar, crème mascarpone et fleurs comestibles de saison.',
    descriptionEn:
      'Madagascar vanilla sponge, mascarpone cream and seasonal edible flowers.',
    descriptionKr: 'Vanille ya Madagascar, mascarpone n’amababa y’igiterwa.',
    price: 95000,
    imageUrl: '/images/cake-vanilla.webp',
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    categoryId: 'cat_custom',
    nameFr: 'Création personnalisée',
    nameEn: 'Bespoke creation',
    nameKr: 'Igisuguti wihariye',
    descriptionFr:
      'Une pièce unique imaginée avec vous : formes, couleurs et parfums choisis ensemble.',
    descriptionEn:
      'A one-of-a-kind piece designed with you: shape, colour palette and flavours chosen together.',
    descriptionKr: 'Igisuguti kimwe gusa, twahimbira hamwe.',
    price: 180000,
    imageUrl: '/images/cake-custom.webp',
  },
  {
    id: '66666666-6666-6666-6666-666666666666',
    categoryId: 'cat_pastry',
    nameFr: 'Assortiment de pâtisseries fines',
    nameEn: 'Fine pastry assortment',
    nameKr: 'Ibikozwe biryoshe',
    descriptionFr:
      'Éclairs au chocolat, macarons pistache-framboise et mille-feuille caramel, à partager.',
    descriptionEn:
      'Chocolate éclairs, pistachio-raspberry macarons and caramel mille-feuille, made to share.',
    descriptionKr: 'Éclairs, macarons na mille-feuille yo kugaburira.',
    price: 38000,
    imageUrl: '/images/cake-pastry.webp',
  },
]

export const INVENTORY_ITEMS = [
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    nameFr: 'Farine',
    nameEn: 'Flour',
    nameKr: 'Ifu',
    quantityLabel: '12 kg',
    status: 'ok',
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    nameFr: 'Sucre',
    nameEn: 'Sugar',
    nameKr: 'Isukari',
    quantityLabel: '5 kg',
    status: 'low',
  },
]
