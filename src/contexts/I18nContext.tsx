import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'

export type Language = 'fr' | 'en' | 'kr'

const STORAGE_KEY = 'dzb.language'
const HTML_LANG: Record<Language, string> = { fr: 'fr', en: 'en', kr: 'rn' }

function isLanguage(value: unknown): value is Language {
  return value === 'fr' || value === 'en' || value === 'kr'
}

function readStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'fr'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isLanguage(stored) ? stored : 'fr'
  } catch {
    return 'fr'
  }
}

interface Translations {
  [key: string]: {
    [L in Language]: string
  }
}

export const translations: Translations = {
  'nav.home': { fr: 'Accueil', en: 'Home', kr: 'Ahabanza' },
  'nav.menu': { fr: 'Menu', en: 'Menu', kr: 'Urutonde' },
  'nav.cakes': { fr: 'Nos gâteaux', en: 'Our cakes', kr: 'Ibisuguti' },
  'nav.maison': { fr: 'La maison', en: 'The house', kr: 'Ikirugo' },
  'nav.contact': { fr: 'Contact', en: 'Contact', kr: 'Twandikire' },
  'nav.order': { fr: 'Commander', en: 'Order', kr: 'Tumako' },
  'nav.dashboard': { fr: 'Tableau de bord', en: 'Dashboard', kr: 'Ibiro' },
  'nav.login': { fr: 'Connexion', en: 'Login', kr: 'Injira' },
  'nav.staffLogin': { fr: 'Espace équipe', en: 'Staff area', kr: 'Abakozi' },
  'nav.logout': { fr: 'Déconnexion', en: 'Sign out', kr: 'Sohoka' },
  'nav.language': { fr: 'Choisir la langue', en: 'Choose language', kr: 'Hitamo ururimi' },
  'staff.roleAdmin': { fr: 'Administrateur', en: 'Administrator', kr: 'Umuyobozi' },
  'staff.roleStaff': { fr: 'Équipe', en: 'Staff', kr: 'Umukozi' },
  'login.title': { fr: 'Connexion personnel', en: 'Staff sign in', kr: 'Kwinjira abakozi' },
  'login.subtitle': {
    fr: 'Accès réservé à l’équipe DzB Cake.',
    en: 'Reserved for the DzB Cake team.',
    kr: 'Kigenewe gusa abakozi ba DzB Cake.',
  },
  'login.email': { fr: 'E-mail', en: 'Email', kr: 'Imeri' },
  'login.password': { fr: 'Mot de passe', en: 'Password', kr: 'Ijambo ry’ibanga' },
  'login.submit': { fr: 'Se connecter', en: 'Sign in', kr: 'Injira' },
  'login.pending': { fr: 'Connexion…', en: 'Signing in…', kr: 'Uri kwinjira…' },
  'login.error': { fr: 'Connexion impossible', en: 'Could not sign in', kr: 'Ntibishobotse kwinjira' },
  'hero.eyebrow': {
    fr: 'Pâtisserie artisanale — Bujumbura',
    en: 'Artisan pâtisserie — Bujumbura',
    kr: 'Ibikozwe mu ntoki — Bujumbura',
  },
  'hero.titleLine': { fr: 'L’art du gâteau,', en: 'The art of cake,', kr: 'Ubuhanga bw’ibisuguti,' },
  'hero.titleAccent': { fr: 'signé DzB.', en: 'signed DzB.', kr: 'bisinywe DzB.' },
  'hero.title': {
    fr: 'DzB Cake - Le goût de Bujumbura',
    en: 'DzB Cake - The Taste of Bujumbura',
    kr: 'DzB Cake - Akaranga k’i Bujumbura',
  },
  'hero.subtitle': {
    fr: 'Gâteaux de mariage, anniversaires et créations sur mesure, faits main chaque jour à Bujumbura.',
    en: 'Wedding cakes, birthday cakes and bespoke creations, handmade every day in Bujumbura.',
    kr: 'Ibisuguti vy’ubukwe, amavuko n’ibihimbwa wihariye, bikorwa mu ntoki i Bujumbura.',
  },
  'hero.cta': { fr: 'Découvrir la collection', en: 'Explore the collection', kr: 'Raba ibisuguti' },
  'hero.ctaSecondary': { fr: 'Commander par téléphone', en: 'Order by phone', kr: 'Tuma ku telefone' },
  'hero.fact1': { fr: 'Fait main chaque jour', en: 'Handmade every day', kr: 'Bikorwa mu ntoki imisi yose' },
  'hero.fact2': { fr: 'Livraison à Bujumbura', en: 'Delivery in Bujumbura', kr: 'Bishirwa i Bujumbura' },
  'hero.fact3': { fr: 'Créations sur mesure', en: 'Bespoke creations', kr: 'Ibihimbwa wihariye' },
  'univers.eyebrow': { fr: 'La carte', en: 'The range', kr: 'Urutonde' },
  'univers.title': {
    fr: 'Quatre univers, une même exigence.',
    en: 'Four worlds, one standard.',
    kr: 'Ibice bine, ubuhanga bumwe.',
  },
  'univers.all': { fr: 'Toute la collection', en: 'Full collection', kr: 'Ibisuguti vyose' },
  'univers.count': { fr: '{n} création(s)', en: '{n} creation(s)', kr: 'Ibihimbwa {n}' },
  'univers.countOne': { fr: '1 création', en: '1 creation', kr: 'Igihimbwa 1' },
  'univers.countMany': { fr: '{n} créations', en: '{n} creations', kr: 'Ibihimbwa {n}' },
  'featured.eyebrow': { fr: 'Les signatures', en: 'Signatures', kr: 'Ivyakirwa' },
  'featured.title': { fr: 'Nos incontournables', en: 'Our essentials', kr: 'Ibitazibagirana' },
  'featured.desc': {
    fr: 'Les créations que nos clients redemandent, préparées à la commande.',
    en: 'The creations our customers ask for again and again, made to order.',
    kr: 'Ibisuguti abakiliya badusaba kenshi, bikorwa ku itumwa.',
  },
  'featured.viewAll': { fr: 'Voir toutes les créations', en: 'View all creations', kr: 'Raba ibisuguti vyose' },
  'featured.see': { fr: 'Voir la fiche', en: 'View details', kr: 'Raba birambuye' },
  'featured.empty': {
    fr: 'La collection est momentanément indisponible.',
    en: 'The collection is temporarily unavailable.',
    kr: 'Ibisuguti ntibiboneka ubu.',
  },
  'maison.eyebrow': { fr: 'La maison', en: 'The house', kr: 'Ikirugo' },
  'maison.title': {
    fr: 'L’art de la pâtisserie, sans compromis.',
    en: 'The craft of pâtisserie, uncompromised.',
    kr: 'Ubuhanga bw’ibisuguti, nta kubura.',
  },
  'maison.lead': {
    fr: 'Chez DzB Cake, chaque gâteau raconte une histoire : la vôtre. Nous imaginons et réalisons à la main des pièces uniques pour vos mariages, anniversaires et réceptions, au cœur de Bujumbura.',
    en: 'At DzB Cake, every cake tells a story: yours. We design and handcraft one-of-a-kind pieces for weddings, birthdays and receptions in the heart of Bujumbura.',
    kr: 'Kuri DzB Cake, igisuguti cose gifise inkuru: iyawe. Twihimbira mu ntoki ibisuguti vyihariye ku bukwe, amavuko n’ibirori i Bujumbura.',
  },
  'maison.c1.title': { fr: 'Ingrédients choisis', en: 'Selected ingredients', kr: 'Ibikoresho vyatoranyijwe' },
  'maison.c1.desc': {
    fr: 'Farine, beurre et fruits sélectionnés avec soin, travaillés le jour même.',
    en: 'Flour, butter and fruit carefully selected and worked the same day.',
    kr: 'Ifu, amavuta n’imbuto vyatoranyijwe, bikoreshwa uwo munsi.',
  },
  'maison.c2.title': { fr: 'Geste artisanal', en: 'Handcrafted gesture', kr: 'Akazi k’intoki' },
  'maison.c2.desc': {
    fr: 'Chaque pièce est montée, lissée et décorée à la main dans notre atelier.',
    en: 'Every piece is layered, smoothed and decorated by hand in our workshop.',
    kr: 'Igisuguti cose gikorwa mu ntoki mu kigo cacu.',
  },
  'maison.c3.title': { fr: 'Entièrement sur mesure', en: 'Entirely bespoke', kr: 'Bihimbwa wihariye' },
  'maison.c3.desc': {
    fr: 'Parfums, formats et décorations pensés avec vous pour votre événement.',
    en: 'Flavours, sizes and decoration designed with you for your event.',
    kr: 'Ukuryoha, ingano n’ishusho bigenwa nawe ku birori vyawe.',
  },
  'maison.cta': { fr: 'Composer mon gâteau', en: 'Design my cake', kr: 'Himba igisuguti cyanje' },
  'process.eyebrow': { fr: 'Comment commander', en: 'How to order', kr: 'Uko utuma' },
  'process.title': {
    fr: 'Trois étapes, et votre gâteau prend vie.',
    en: 'Three steps, and your cake comes to life.',
    kr: 'Intambwe eshatu, igisuguti cawe kirakorwa.',
  },
  'process.s1.title': { fr: 'Choisissez votre création', en: 'Choose your creation', kr: 'Hitamo igisuguti' },
  'process.s1.desc': {
    fr: 'Parcourez la collection et sélectionnez le gâteau qui vous ressemble.',
    en: 'Browse the collection and pick the cake that feels like you.',
    kr: 'Raba ibisuguti hanyuma uhitore ukunda.',
  },
  'process.s2.title': { fr: 'Envoyez votre demande', en: 'Send your request', kr: 'Ohereza itumwa ryawe' },
  'process.s2.desc': {
    fr: 'Indiquez la date, la quantité et vos souhaits en quelques secondes.',
    en: 'Tell us the date, quantity and any wishes in just a few seconds.',
    kr: 'Tanga itariki, umubare n’ivyo ushaka mu kanya gato.',
  },
  'process.s3.title': { fr: 'Nous préparons le reste', en: 'We take care of the rest', kr: 'Turakora ibisigaye' },
  'process.s3.desc': {
    fr: 'Nous vous rappelons pour confirmer les détails et lancer la préparation.',
    en: 'We call you back to confirm the details and start preparing.',
    kr: 'Turaguhamagara kugira twemeze ibisabwa hanyuma dutangire.',
  },
  'process.cta': { fr: 'Passer commande', en: 'Place an order', kr: 'Tuma ubu' },
  'contact.title': { fr: 'Parlons de votre événement.', en: 'Let’s talk about your event.', kr: 'Tuvugane ku birori vyawe.' },
  'contact.desc': {
    fr: 'Une question, une envie particulière ? Notre équipe vous répond avec plaisir.',
    en: 'A question or a special request? Our team will be glad to help.',
    kr: 'Ikibazo canke ico ushaka cane? Turakuzigira.',
  },
  'contact.phone': { fr: 'Téléphone', en: 'Phone', kr: 'Telefone' },
  'contact.email': { fr: 'E-mail', en: 'Email', kr: 'Imeri' },
  'contact.address': { fr: 'Atelier', en: 'Workshop', kr: 'Aho dukorera' },
  'categories.title': { fr: 'Nos univers', en: 'Our worlds', kr: 'Ibice vyacu' },
  'categories.seeMore': { fr: 'Découvrir', en: 'Discover', kr: 'Raba' },
  'about.title': {
    fr: 'L’Art de la Pâtisserie à Bujumbura',
    en: 'The Art of Pastry in Bujumbura',
    kr: 'Ubushobozi bwo gukora ibisuguti i Bujumbura',
  },
  'about.quote': {
    fr: 'Chez DzB Cake, nous croyons que chaque gâteau raconte une histoire. Notre mission est de rendre vos célébrations inoubliables grâce à des créations uniques, faites avec passion au cœur de Bujumbura.',
    en: 'At DzB Cake, we believe every cake tells a story. Our mission is to make your celebrations unforgettable with unique creations, made with passion in the heart of Bujumbura.',
    kr: 'Kuri DzB Cake, twizera ko igisuguti cose gifise inkuru. Intumbero yacu ni ukugira ibirori vyanyu bitazibagirana.',
  },
  'about.bullet1': { fr: 'Ingrédients frais et locaux', en: 'Fresh, local ingredients', kr: 'Ibikoresho bishasha kandi biva hafi' },
  'about.bullet2': {
    fr: 'Designs personnalisés selon vos envies',
    en: 'Custom designs to match your vision',
    kr: 'Imiterere yo guhitamo ukunda',
  },
  'about.bullet3': {
    fr: 'Livraison rapide dans tout Bujumbura',
    en: 'Fast delivery across Bujumbura',
    kr: 'Kohereza vuba muri Bujumbura yose',
  },
  'about.cta': { fr: 'Notre Histoire', en: 'Our Story', kr: 'Inkuru yacu' },
  'about.artisan': { fr: 'Artisanal', en: 'Handcrafted', kr: 'Akazi k’intoki' },
  'catalog.eyebrow': { fr: 'La collection', en: 'The collection', kr: 'Ibisuguti' },
  'catalog.title': { fr: 'Nos gâteaux', en: 'Our cakes', kr: 'Ibisuguti vyacu' },
  'catalog.count': { fr: '{n} création(s) à découvrir', en: '{n} creation(s) to discover', kr: 'Ibihimbwa {n}' },
  'catalog.countOne': { fr: '1 création à découvrir', en: '1 creation to discover', kr: 'Igihimbwa 1' },
  'catalog.countMany': { fr: '{n} créations à découvrir', en: '{n} creations to discover', kr: 'Ibihimbwa {n}' },
  'catalog.errorTitle': {
    fr: 'La collection ne peut pas être chargée',
    en: 'The collection could not be loaded',
    kr: 'Ibisuguti ntibishoboye gupakurwa',
  },
  'catalog.errorDesc': {
    fr: 'Vérifiez votre connexion puis réessayez dans un instant.',
    en: 'Check your connection and try again in a moment.',
    kr: 'Raba internet yawe hanyuma ugerageze.',
  },
  'catalog.retry': { fr: 'Réessayer', en: 'Try again', kr: 'Gerageza' },
  'cakes.subtitle': {
    fr: 'Découvrez nos délices sucrés pour toutes vos occasions.',
    en: 'Discover our sweet treats for every occasion.',
    kr: 'Menya ibisuguti vyacu ku bihe vyose.',
  },
  'cakes.searchPlaceholder': { fr: 'Rechercher un gâteau…', en: 'Search for a cake…', kr: 'Shakisha igisuguti…' },
  'cakes.searchLabel': { fr: 'Rechercher dans la collection', en: 'Search the collection', kr: 'Shakisha mu bisuguti' },
  'cakes.filterLabel': { fr: 'Filtrer par catégorie', en: 'Filter by category', kr: 'Shungura mu mice' },
  'cakes.all': { fr: 'Tous', en: 'All', kr: 'Byose' },
  'cakes.order': { fr: 'Commander', en: 'Order', kr: 'Tumako' },
  'cakes.emptyTitle': { fr: 'Aucun gâteau trouvé', en: 'No cakes found', kr: 'Nta bisuguti bibonetse' },
  'cakes.emptyDesc': {
    fr: 'Essayez de modifier vos filtres ou votre recherche.',
    en: 'Try changing your filters or search.',
    kr: 'Gerageza guhindura uko urondera.',
  },
  'cakes.showAll': { fr: 'Tout afficher', en: 'Show all', kr: 'Erekana byose' },
  'order.title': { fr: 'Commander', en: 'Place order', kr: 'Tumako' },
  'order.subtitle': { fr: 'Réponse rapide pour confirmer les détails.', en: 'We will get back to you quickly to confirm details.', kr: 'Tuzokwishura vuba kugira twemeze.' },
  'order.name': { fr: 'Nom complet', en: 'Full name', kr: 'Izina ryuzuye' },
  'order.phone': { fr: 'Téléphone', en: 'Phone', kr: 'Telefone' },
  'order.qty': { fr: 'Quantité', en: 'Quantity', kr: 'Umubare' },
  'order.date': { fr: 'Date de livraison souhaitée', en: 'Preferred delivery date', kr: 'Itariki yo kohereza' },
  'order.note': { fr: 'Note (optionnel)', en: 'Note (optional)', kr: 'Ikindi (si ngombwa)' },
  'order.notePlaceholder': {
    fr: 'Un message, une inscription sur le gâteau…',
    en: 'A message, a cake topper, anything else…',
    kr: 'Ubutumwa, ikinyabupfura ku gisuguti…',
  },
  'order.total': { fr: 'Total estimé', en: 'Estimated total', kr: 'Igiteranyo' },
  'order.submit': { fr: 'Envoyer la commande', en: 'Submit order', kr: 'Ohereza' },
  'order.sending': { fr: 'Envoi…', en: 'Sending…', kr: 'Biracyoherezwa…' },
  'order.cancel': { fr: 'Annuler', en: 'Cancel', kr: 'Hagarika' },
  'order.close': { fr: 'Fermer', en: 'Close', kr: 'Funga' },
  'order.success': { fr: 'Commande enregistrée !', en: 'Order placed!', kr: 'Itumwa ryanditswe!' },
  'order.error': { fr: 'Impossible d’envoyer la commande', en: 'Could not place order', kr: 'Ntibishobotse kohereza' },
  'order.confirmedTitle': { fr: 'Merci pour votre commande !', en: 'Thank you for your order!', kr: 'Murakoze ku mutumwa!' },
  'order.confirmedBody': {
    fr: 'Nous vous contactons sous peu pour confirmer la livraison.',
    en: 'We will contact you shortly to confirm delivery.',
    kr: 'Tuzobabona vuba kugira tuboneye kohereza.',
  },
  'order.confirmedRef': { fr: 'Référence', en: 'Reference', kr: 'Nimero' },
  'order.backCatalog': { fr: 'Retour au catalogue', en: 'Back to catalog', kr: 'Subira ku bisuguti' },
  'order.backHome': { fr: 'Accueil', en: 'Home', kr: 'Ahabanza' },
  'cake.notFound': { fr: 'Gâteau introuvable', en: 'Cake not found', kr: 'Nta suguti ribonetse' },
  'cake.notFoundDesc': {
    fr: 'Cette création n’est plus disponible dans la collection.',
    en: 'This creation is no longer available in the collection.',
    kr: 'Iki gisuguti ntikiboneka.',
  },
  'cake.backToCatalog': { fr: 'Retour aux gâteaux', en: 'Back to cakes', kr: 'Subira ku bisuguti' },
  'cake.viewDetail': { fr: 'Voir la fiche', en: 'View details', kr: 'Raba birambuye' },
  'cake.orderCta': { fr: 'Commander ce gâteau', en: 'Order this cake', kr: 'Tuma iki gisuguti' },
  'cake.unitPrice': { fr: 'Prix à l’unité', en: 'Unit price', kr: 'Igiciro' },
  'cake.meta.delivery': { fr: 'Livraison', en: 'Delivery', kr: 'Kohereza' },
  'cake.meta.deliveryValue': { fr: 'Partout à Bujumbura', en: 'Across Bujumbura', kr: 'I Bujumbura hose' },
  'cake.meta.lead': { fr: 'Commande', en: 'Ordering', kr: 'Itumwa' },
  'cake.meta.leadValue': { fr: 'Sur mesure, à l’avance', en: 'Bespoke, in advance', kr: 'Wihariye, mbere y’igihe' },
  'cake.meta.confirm': { fr: 'Confirmation', en: 'Confirmation', kr: 'Kwemeza' },
  'cake.meta.confirmValue': { fr: 'Par téléphone', en: 'By phone', kr: 'Ku telefone' },
  'notFound.title': { fr: 'Page introuvable', en: 'Page not found', kr: 'Urupapuro ntirubonetse' },
  'notFound.desc': {
    fr: 'La page que vous cherchez n’existe pas ou a été déplacée.',
    en: 'The page you are looking for does not exist or has moved.',
    kr: 'Urupapuro urondera ntirubaho canke rwarimutswe.',
  },
  'notFound.cta': { fr: 'Retour à l’accueil', en: 'Back to home', kr: 'Subira ahabanza' },
  'dashboard.inventoryFallback': {
    fr: 'Données inventaire via l’API (connecté en tant qu’équipe).',
    en: 'Inventory data from the API (signed in as staff).',
    kr: 'Amakuru ya stock biva kuri API (winjiye nk’umukozi).',
  },
  'dashboard.desc': { fr: 'Gérez DzB Cake au quotidien.', en: 'Run DzB Cake day to day.', kr: 'Genzura DzB Cake buri munsi.' },
  'dashboard.newCake': { fr: 'Nouveau gâteau', en: 'New cake', kr: 'Igisuguti gishasha' },
  'dashboard.revenue': { fr: 'Revenu total', en: 'Total revenue', kr: 'Amafaranga yose' },
  'dashboard.revenueTrend': { fr: 'vs mois dernier', en: 'vs last month', kr: 'kuruta ukwezi kwaheruka' },
  'dashboard.pendingOrders': { fr: 'Commandes en cours', en: 'Active orders', kr: 'Ibitumwa biri mu nzira' },
  'dashboard.cakeCount': { fr: 'Total gâteaux', en: 'Total cakes', kr: 'Umubare w’ibisuguti' },
  'dashboard.tab.overview': { fr: 'Aperçu', en: 'Overview', kr: 'Incamake' },
  'dashboard.tab.orders': { fr: 'Commandes', en: 'Orders', kr: 'Ibitumwa' },
  'dashboard.tab.inventory': { fr: 'Inventaire / Marché', en: 'Inventory / Market', kr: 'Ibintu / isoko' },
  'dashboard.tab.catalog': { fr: 'Catalogue gâteaux', en: 'Cake catalog', kr: 'Urutonde rw’ibisuguti' },
  'dashboard.urgent': { fr: 'Urgent', en: 'Urgent', kr: 'Byihutirwa' },
  'dashboard.urgentCount': {
    fr: '{n} commande(s) attendent votre attention.',
    en: '{n} order(s) need your attention.',
    kr: 'Ibitumwa {n} bikeneye kwitaho.',
  },
  'dashboard.viewOrders': { fr: 'Voir les commandes', en: 'View orders', kr: 'Raba ibitumwa' },
  'dashboard.marketTitle': { fr: 'Le marché du jour', en: 'Today’s market', kr: 'Isoko ry’uyu musi' },
  'dashboard.marketDesc': {
    fr: 'Suivez vos ingrédients et le stock de la maison.',
    en: 'Track ingredients and in-house stock.',
    kr: 'Kurikirana ibikoresho n’ibisigaye.',
  },
  'dashboard.manageMarket': { fr: 'Gérer le marché', en: 'Manage market', kr: 'Genzura isoko' },
  'dashboard.statusUpdated': { fr: 'Statut mis à jour', en: 'Status updated', kr: 'Imiterere yahindutse' },
  'dashboard.col.client': { fr: 'Client', en: 'Customer', kr: 'Umukiriya' },
  'dashboard.col.total': { fr: 'Total', en: 'Total', kr: 'Igiteranyo' },
  'dashboard.col.status': { fr: 'Statut', en: 'Status', kr: 'Imiterere' },
  'dashboard.col.date': { fr: 'Date', en: 'Date', kr: 'Itariki' },
  'dashboard.status.pending': { fr: 'En attente', en: 'Pending', kr: 'Bitegereje' },
  'dashboard.status.preparing': { fr: 'Préparation', en: 'Preparing', kr: 'Bitegurwa' },
  'dashboard.status.ready': { fr: 'Prêt', en: 'Ready', kr: 'Biteguye' },
  'dashboard.status.delivered': { fr: 'Livré', en: 'Delivered', kr: 'Byarungitswe' },
  'dashboard.status.cancelled': { fr: 'Annulé', en: 'Cancelled', kr: 'Byahagaritswe' },
  'dashboard.action.prepare': { fr: 'Préparer', en: 'Prepare', kr: 'Tezura' },
  'dashboard.action.ready': { fr: 'Prêt', en: 'Mark ready', kr: 'Tunganya' },
  'dashboard.ordersEmptyTitle': { fr: 'Aucune commande', en: 'No orders yet', kr: 'Nta matumwa' },
  'dashboard.ordersEmptyDesc': {
    fr: 'Les commandes apparaîtront ici dès qu’un client passera une commande.',
    en: 'Orders will show here when customers place them.',
    kr: 'Ibitumwa bizohagarara hano igihe abakiriya batumye.',
  },
  'dashboard.inventoryTitle': { fr: 'Inventaire (aperçu)', en: 'Inventory (preview)', kr: 'Ibintu (incamake)' },
  'dashboard.inventoryDesc': {
    fr: 'Suivi des ingrédients (table MySQL `inventory_items`, réservé au personnel).',
    en: 'Ingredient tracking (MySQL `inventory_items` table, staff only).',
    kr: 'Gukurikirana ibikoresho (MySQL, abakozi gusa).',
  },
  'dashboard.chart.title': { fr: 'Commandes (7 jours)', en: 'Orders (7 days)', kr: 'Ibitumwa (imisi 7)' },
  'dashboard.chart.empty': { fr: 'Pas encore assez de données', en: 'Not enough data yet', kr: 'Nta makuru ahagije' },
  'dashboard.editCake': { fr: 'Modifier', en: 'Edit', kr: 'Guhindura' },
  'dashboard.deleteCake': { fr: 'Supprimer', en: 'Delete', kr: 'Gusiba' },
  'dashboard.cakeSaved': { fr: 'Gâteau enregistré', en: 'Cake saved', kr: 'Igisuguti ryabitswe' },
  'dashboard.cakeDeleted': { fr: 'Gâteau supprimé', en: 'Cake deleted', kr: 'Igisuguti ryasibwe' },
  'dashboard.sidebar.quick': { fr: 'Raccourcis', en: 'Shortcuts', kr: 'Inzira ngufi' },
  'dashboard.sidebar.ordersHint': {
    fr: 'Utilisez l’onglet Commandes dans le tableau de bord',
    en: 'Use the Orders tab in the dashboard',
    kr: 'Koresha urupapuro rw’ibitumwa',
  },
  'footer.tagline': {
    fr: 'Pâtisserie artisanale à Bujumbura. Des gâteaux faits main pour vos plus beaux moments.',
    en: 'Artisan pâtisserie in Bujumbura. Handmade cakes for your finest moments.',
    kr: 'Ibikozwe mu ntoki i Bujumbura ku bihe vyawe vyiza.',
  },
  'footer.nav': { fr: 'Navigation', en: 'Navigation', kr: 'Izindi nzira' },
  'footer.contact': { fr: 'Contact', en: 'Contact', kr: 'Twandikire' },
  'footer.service': { fr: 'Prestations', en: 'Services', kr: 'Ivyo dukora' },
  'footer.service1': { fr: 'Gâteaux de mariage', en: 'Wedding cakes', kr: 'Ibisuguti vy’ubukwe' },
  'footer.service2': { fr: 'Anniversaires & fêtes', en: 'Birthdays & parties', kr: 'Amavuko n’ibirori' },
  'footer.service3': { fr: 'Livraison à Bujumbura', en: 'Delivery in Bujumbura', kr: 'Kohereza i Bujumbura' },
  'footer.phone': { fr: '+257 69 00 00 00', en: '+257 69 00 00 00', kr: '+257 69 00 00 00' },
  'footer.email': { fr: 'contact@dzbcake.bi', en: 'contact@dzbcake.bi', kr: 'contact@dzbcake.bi' },
  'footer.addressLine1': { fr: 'Bujumbura, Burundi', en: 'Bujumbura, Burundi', kr: 'Bujumbura, Burundi' },
  'footer.addressLine2': { fr: 'Kamenge, 15e Avenue', en: 'Kamenge, 15th Avenue', kr: 'Kamenge, 15e Avenue' },
  'footer.newsletter': { fr: 'Newsletter', en: 'Newsletter', kr: 'Amakuru' },
  'footer.newsletterDesc': {
    fr: 'Restez informé de nos nouvelles créations et offres spéciales.',
    en: 'Hear about new creations and special offers.',
    kr: 'Menya ibipya n’ingorane nziza.',
  },
  'footer.emailPlaceholder': { fr: 'Votre email', en: 'Your email', kr: 'Imeri yawe' },
  'footer.subscribe': { fr: 'S’inscrire', en: 'Subscribe', kr: 'Iyandikishe' },
  'footer.subscribeSuccess': {
    fr: 'Merci ! Vous êtes inscrit à la newsletter.',
    en: 'Thanks! You are subscribed to our newsletter.',
    kr: 'Murakoze! Wanditswe ku makuru.',
  },
  'footer.subscribeInvalid': {
    fr: 'Veuillez entrer une adresse e-mail valide.',
    en: 'Please enter a valid email address.',
    kr: 'Andika imeri yemewe.',
  },
  'footer.credit': { fr: 'Made By Krams', en: 'Made By Krams', kr: 'Made By Krams' },
  'footer.rights': { fr: 'Tous droits réservés.', en: 'All rights reserved.', kr: 'Uburenganzira bwose burabitswe.' },
  'loading.app': { fr: 'Chargement de DzB Cake…', en: 'Loading DzB Cake…', kr: 'Gupakira DzB Cake…' },
  'dashboard.cakeForm.titleNew': { fr: 'Nouveau gâteau', en: 'New cake', kr: 'Igisuguti gishasha' },
  'dashboard.cakeForm.titleEdit': { fr: 'Modifier le gâteau', en: 'Edit cake', kr: 'Guhindura igisuguti' },
  'dashboard.cakeForm.category': { fr: 'Catégorie', en: 'Category', kr: 'Icyiciro' },
  'dashboard.cakeForm.nameFr': { fr: 'Nom (FR)', en: 'Name (FR)', kr: 'Izina (FR)' },
  'dashboard.cakeForm.nameEn': { fr: 'Nom (EN)', en: 'Name (EN)', kr: 'Izina (EN)' },
  'dashboard.cakeForm.nameKr': { fr: 'Nom (KR)', en: 'Name (KR)', kr: 'Izina (KR)' },
  'dashboard.cakeForm.descFr': { fr: 'Description (FR)', en: 'Description (FR)', kr: 'Ibisobanuro (FR)' },
  'dashboard.cakeForm.descEn': { fr: 'Description (EN)', en: 'Description (EN)', kr: 'Ibisobanuro (EN)' },
  'dashboard.cakeForm.descKr': { fr: 'Description (KR)', en: 'Description (KR)', kr: 'Ibisobanuro (KR)' },
  'dashboard.cakeForm.price': { fr: 'Prix (BIF)', en: 'Price (BIF)', kr: 'Igiciro (BIF)' },
  'dashboard.cakeForm.imageUrl': { fr: 'URL image', en: 'Image URL', kr: 'URL y’ishusho' },
  'dashboard.cakeForm.save': { fr: 'Enregistrer', en: 'Save', kr: 'Bika' },
  'dashboard.cakeForm.cancel': { fr: 'Fermer', en: 'Close', kr: 'Funga' },
  'dashboard.inventory.col.item': { fr: 'Article', en: 'Item', kr: 'Ikintu' },
  'dashboard.inventory.col.qty': { fr: 'Stock', en: 'Stock', kr: 'Umubare' },
  'dashboard.inventory.col.status': { fr: 'État', en: 'Status', kr: 'Imiterere' },
  'dashboard.inv.ok': { fr: 'Disponible', en: 'In stock', kr: 'Bihari' },
  'dashboard.inv.low': { fr: 'Stock bas', en: 'Low stock', kr: 'Bike' },
  'inv.flour': { fr: 'Farine', en: 'Flour', kr: 'Ifu' },
  'inv.flour.qty': { fr: '12 kg', en: '12 kg', kr: '12 kg' },
  'inv.butter': { fr: 'Beurre', en: 'Butter', kr: 'Amavuta' },
  'inv.butter.qty': { fr: '8 kg', en: '8 kg', kr: '8 kg' },
  'inv.sugar': { fr: 'Sucre', en: 'Sugar', kr: 'Isukari' },
  'inv.sugar.qty': { fr: '5 kg', en: '5 kg', kr: '5 kg' },
  'inv.chocolate': { fr: 'Chocolat', en: 'Chocolate', kr: 'Shokola' },
  'inv.chocolate.qty': { fr: '3 kg', en: '3 kg', kr: '3 kg' },
  'dashboard.confirmDelete': { fr: 'Supprimer ce gâteau ?', en: 'Delete this cake?', kr: 'Gusiba iryo suguti?' },
  'lang.fr': { fr: 'Français', en: 'French', kr: 'Igifaransa' },
  'lang.en': { fr: 'Anglais', en: 'English', kr: 'Icongereza' },
  'lang.kr': { fr: 'Kirundi', en: 'Kirundi', kr: 'Ikirundi' },
}

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage)

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[language]
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      /* stockage indisponible (navigation privée) : la langue reste en mémoire */
    }
  }, [language])

  const setLanguage = useCallback((lang: Language) => {
    if (isLanguage(lang)) setLanguageState(lang)
  }, [])

  const t = useCallback(
    (key: string): string => translations[key]?.[language] || key,
    [language],
  )

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
