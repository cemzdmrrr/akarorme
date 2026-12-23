/* ===================================================
   Admin Blob Store — Vercel Blob-backed persistent
   storage for all admin entities (references, collections,
   fabrics, pages, settings, messages, media).
   =================================================== */

import { put, get, head, BlobNotFoundError, BlobPreconditionFailedError } from '@vercel/blob';
import type {
  AdminBlogPost,
  AdminCollection,
  AdminFabricType,
  AdminReference,
  ContactMessage,
  MediaItem,
  PageContent,
  SiteSettings,
} from '@/types/admin';
import { DEFAULT_PAGE_CONTENT, mergePagesWithDefaults } from '@/data/page-content';

// ─── Blob Paths ──────────────────────────────────────
const BLOB = {
  blogPosts: 'data/blog-posts.json',
  references: 'data/references.json',
  collections: 'data/collections.json',
  fabrics: 'data/fabrics.json',
  messages: 'data/messages.json',
  media: 'data/media.json',
  pages: 'data/pages.json',
  settings: 'data/settings.json',
} as const;

// ─── Helpers ────────────────────────────────────────
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function readBlob<T>(path: string): Promise<T | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const result = await get(path, { access: 'private' });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const reader = result.stream.getReader();
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    const text = new TextDecoder().decode(
      chunks.reduce((acc, chunk) => {
        const merged = new Uint8Array(acc.length + chunk.length);
        merged.set(acc);
        merged.set(chunk, acc.length);
        return merged;
      }, new Uint8Array(0)),
    );
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function writeBlob<T>(path: string, data: T): Promise<void> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not configured');
  }
  await put(path, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

// ─── REFERENCES ─────────────────────────────────────
export async function getPersistedReferences(): Promise<AdminReference[]> {
  const data = await readBlob<AdminReference[]>(BLOB.references);
  return Array.isArray(data) ? data : [];
}

export async function createPersistedReference(
  data: Omit<AdminReference, 'id' | 'createdAt'>,
): Promise<AdminReference> {
  const ref: AdminReference = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  const list = await getPersistedReferences();
  list.push(ref);
  await writeBlob(BLOB.references, list);
  return ref;
}

export async function updatePersistedReference(
  id: string,
  data: Partial<AdminReference>,
): Promise<AdminReference | null> {
  const list = await getPersistedReferences();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...data };
  await writeBlob(BLOB.references, list);
  return list[idx];
}

export async function deletePersistedReference(id: string): Promise<boolean> {
  const list = await getPersistedReferences();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  await writeBlob(BLOB.references, list);
  return true;
}

// ─── COLLECTIONS ────────────────────────────────────
export async function getPersistedCollections(): Promise<AdminCollection[]> {
  const data = await readBlob<AdminCollection[]>(BLOB.collections);
  return Array.isArray(data) ? data : [];
}

export async function createPersistedCollection(
  data: Omit<AdminCollection, 'id' | 'slug' | 'createdAt' | 'updatedAt'>,
): Promise<AdminCollection> {
  const now = new Date().toISOString();
  const collection: AdminCollection = {
    ...data,
    id: generateId(),
    slug: slugify(data.name),
    createdAt: now,
    updatedAt: now,
  };
  const list = await getPersistedCollections();
  list.push(collection);
  await writeBlob(BLOB.collections, list);
  return collection;
}

export async function updatePersistedCollection(
  id: string,
  data: Partial<AdminCollection>,
): Promise<AdminCollection | null> {
  const list = await getPersistedCollections();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
  if (data.name) list[idx].slug = slugify(data.name);
  await writeBlob(BLOB.collections, list);
  return list[idx];
}

export async function deletePersistedCollection(id: string): Promise<boolean> {
  const list = await getPersistedCollections();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  await writeBlob(BLOB.collections, list);
  return true;
}

// ─── FABRICS ────────────────────────────────────────
export async function getPersistedFabrics(): Promise<AdminFabricType[]> {
  const data = await readBlob<AdminFabricType[]>(BLOB.fabrics);
  if (!Array.isArray(data)) return [];

  const legacyCircularFabricNames = new Set([
    'Single Jersey',
    'Rib Knit',
    'Interlock',
    'Piqué Knit',
    'French Terry',
    'Jacquard',
    'Cable Knit',
  ]);

  if (!data.some((fabric) => legacyCircularFabricNames.has(fabric.name))) {
    return data;
  }

  const now = new Date().toISOString();
  const flatKnitStructures = [
    ['İnce Triko', '12–14 GG', 'Pamuk, viskon ve karışımlı iplikler', 'Hafif kazak, bluz ve yazlık triko ürünleri için ince ve dengeli örme yapıları.', '/images/fabrics/single-jersey.jpg'],
    ['Ribana Yapılar', '7–14 GG', 'Projeye özel iplik seçenekleri', 'Esneklik ve form dayanımı sağlayan farklı ribana varyasyonları.', '/images/fabrics/rib-knit.jpg'],
    ['Jakar Triko', 'Projeye özel', 'Tek ve çok renkli iplik seçenekleri', 'Markaya özel desenlerin düz triko makinelerinde örülerek oluşturulduğu jakar ürünler.', '/images/fabrics/jacquard.jpg'],
    ['Saç Örgü Triko', 'Projeye özel', 'Pamuk, yün ve karışımlı iplikler', 'Kazak, hırka ve dış giyim ürünlerinde kullanılan dokulu saç örgü yapıları.', '/images/fabrics/cable-jacquard.jpg'],
    ['Fully Fashioned Üretim', 'Modele özel', 'Koleksiyona uygun iplik seçenekleri', 'Ürün parçalarının forma uygun örülmesiyle fireyi ve ek işlemleri azaltan üretim yöntemi.', '/images/fabrics/milano-rib.jpg'],
    ['Hırka ve Dış Giyim', 'Modele özel', 'Mevsime uygun iplik seçenekleri', 'Konfeksiyon, ütü ve son işlemleri tamamlanmış hırka ve triko dış giyim çözümleri.', '/images/fabrics/pique.jpg'],
  ];

  return flatKnitStructures.map(([name, gauge, composition, description, image], index) => ({
    id: `flat-knit-${index + 1}`,
    slug: slugify(name),
    name,
    gauge,
    composition,
    weight: '',
    description,
    image,
    createdAt: now,
    updatedAt: now,
  }));
}

export async function createPersistedFabric(
  data: Omit<AdminFabricType, 'id' | 'slug' | 'createdAt' | 'updatedAt'>,
): Promise<AdminFabricType> {
  const now = new Date().toISOString();
  const fabric: AdminFabricType = {
    ...data,
    id: generateId(),
    slug: slugify(data.name),
    createdAt: now,
    updatedAt: now,
  };
  const list = await getPersistedFabrics();
  list.push(fabric);
  await writeBlob(BLOB.fabrics, list);
  return fabric;
}

export async function updatePersistedFabric(
  id: string,
  data: Partial<AdminFabricType>,
): Promise<AdminFabricType | null> {
  const list = await getPersistedFabrics();
  const idx = list.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
  if (data.name) list[idx].slug = slugify(data.name);
  await writeBlob(BLOB.fabrics, list);
  return list[idx];
}

export async function deletePersistedFabric(id: string): Promise<boolean> {
  const list = await getPersistedFabrics();
  const idx = list.findIndex((f) => f.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  await writeBlob(BLOB.fabrics, list);
  return true;
}

// ─── MESSAGES ───────────────────────────────────────
async function inboxSnapshot(): Promise<{list: ContactMessage[]; etag?: string}> {
  const result = await get(BLOB.messages, { access: 'private', useCache: false });
  if (!result) return {list: []};
  if (result.statusCode !== 200 || !result.stream || !result.blob.etag) throw new Error('Inbox unavailable');
  const list = await new Response(result.stream).json();
  if (!Array.isArray(list)) throw new Error('Invalid inbox');
  return {list, etag: result.blob.etag};
}

export async function getPersistedMessages(): Promise<ContactMessage[]> {
  return (await inboxSnapshot()).list;
}

async function changeInbox<T>(edit: (list: ContactMessage[]) => T | null): Promise<T | null> {
  for (let attempt = 0; ; attempt++) {
    // Capture the storage version before reading the uncached body. The
    // download response may carry a quoted or weak HTTP validator.
    const metadata = await head(BLOB.messages).catch(error => {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    });
    const etag = metadata?.etag;
    const {list, etag: downloadTag} = await inboxSnapshot();
    if (metadata && !etag) throw new Error('Inbox unavailable');
    if (!!etag !== !!downloadTag) {
      if (attempt < 3) continue;
      throw new Error('Inbox unavailable');
    }
    const value = edit(list);
    if (value === null) return null;
    try {
      await put(BLOB.messages, Buffer.from(JSON.stringify(list), 'utf8'), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        ...(etag ? {allowOverwrite: true, ifMatch: etag} : {allowOverwrite: false}),
      });
      return value;
    } catch (error) {
      if (attempt >= 3 || !(error instanceof BlobPreconditionFailedError)) throw error;
    }
  }
}

export async function createPersistedMessage(
  data: Omit<ContactMessage, 'id' | 'read' | 'responded' | 'createdAt'>,
): Promise<ContactMessage> {
  const msg: ContactMessage = {
    ...data,
    id: generateId(),
    read: false,
    responded: false,
    createdAt: new Date().toISOString(),
  };
  await changeInbox(list => list.unshift(msg));
  return msg;
}

export async function updatePersistedMessage(
  id: string,
  data: Partial<ContactMessage>,
): Promise<ContactMessage | null> {
  return changeInbox(list => {
    const idx = list.findIndex(m => m.id === id);
    if (idx < 0) return null;
    list[idx] = { ...list[idx], ...data, id };
    return list[idx];
  });
}

export async function deletePersistedMessage(id: string): Promise<boolean> {
  return (await deleteInboxSelection([id])) !== null;
}

export async function deleteInboxSelection(ids: string[]) {
  const selected = new Set(ids);
  return changeInbox(list => {
    const kept = list.filter(m => !selected.has(m.id));
    if (!selected.size || list.length - kept.length !== selected.size ||
        new Set(list.filter(m => selected.has(m.id)).map(m => m.id)).size !== selected.size) return null;
    list.splice(0, list.length, ...kept);
    return kept;
  });
}

// ─── MEDIA ──────────────────────────────────────────
export async function getPersistedMedia(): Promise<MediaItem[]> {
  const data = await readBlob<MediaItem[]>(BLOB.media);
  return Array.isArray(data) ? data : [];
}

export async function createPersistedMedia(
  data: Omit<MediaItem, 'id' | 'createdAt'>,
): Promise<MediaItem> {
  const item: MediaItem = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  const list = await getPersistedMedia();
  list.unshift(item);
  await writeBlob(BLOB.media, list);
  return item;
}

export async function updatePersistedMedia(
  id: string,
  data: Partial<MediaItem>,
): Promise<MediaItem | null> {
  const list = await getPersistedMedia();
  const idx = list.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...data };
  await writeBlob(BLOB.media, list);
  return list[idx];
}

export async function deletePersistedMedia(id: string): Promise<boolean> {
  const list = await getPersistedMedia();
  const idx = list.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  await writeBlob(BLOB.media, list);
  return true;
}

// BLOG POSTS
export async function getPersistedBlogPosts(): Promise<AdminBlogPost[]> {
  const data = await readBlob<AdminBlogPost[]>(BLOB.blogPosts);
  return Array.isArray(data) ? data : [];
}

export async function createPersistedBlogPost(
  data: Omit<AdminBlogPost, 'id' | 'slug' | 'createdAt' | 'updatedAt'>,
): Promise<AdminBlogPost> {
  const now = new Date().toISOString();
  const post: AdminBlogPost = {
    ...data,
    id: generateId(),
    slug: slugify(data.title),
    createdAt: now,
    updatedAt: now,
  };

  const list = await getPersistedBlogPosts();
  list.unshift(post);
  await writeBlob(BLOB.blogPosts, list);
  return post;
}

export async function updatePersistedBlogPost(
  id: string,
  data: Partial<AdminBlogPost>,
): Promise<AdminBlogPost | null> {
  const list = await getPersistedBlogPosts();
  const index = list.findIndex((post) => post.id === id);
  if (index === -1) return null;

  list[index] = {
    ...list[index],
    ...data,
    slug: data.title ? slugify(data.title) : list[index].slug,
    updatedAt: new Date().toISOString(),
  };

  await writeBlob(BLOB.blogPosts, list);
  return list[index];
}

export async function deletePersistedBlogPost(id: string): Promise<boolean> {
  const list = await getPersistedBlogPosts();
  const index = list.findIndex((post) => post.id === id);
  if (index === -1) return false;
  list.splice(index, 1);
  await writeBlob(BLOB.blogPosts, list);
  return true;
}

// ─── PAGES ──────────────────────────────────────────
export async function getPersistedPages(): Promise<PageContent[]> {
  const data = await readBlob<PageContent[]>(BLOB.pages);
  if (!Array.isArray(data) || data.length === 0) {
    return DEFAULT_PAGE_CONTENT;
  }
  return mergePagesWithDefaults(data);
}

export async function updatePersistedPage(
  id: string,
  sections: PageContent['sections'],
): Promise<PageContent | null> {
  const list = await getPersistedPages();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], sections, updatedAt: new Date().toISOString() };
  await writeBlob(BLOB.pages, list);
  return list[idx];
}

export async function persistPages(pages: PageContent[]): Promise<void> {
  await writeBlob(BLOB.pages, pages);
}

// ─── SETTINGS ───────────────────────────────────────
const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'AKAR ÖRME',
  siteDescription: 'Premium Knitwear Manufacturing',
  contactEmail: 'bilgi@akarorme.com',
  contactPhone: '+90 (212) 886 00 42',
  address: 'İkitelli OSB, Atatürk Bulvarı No: 42, Başakşehir, İstanbul 34307',
  footerText: '© {year} Akar Örme. All rights reserved.',
  socialLinks: [
    { platform: 'instagram', url: 'https://instagram.com/akarorme' },
    { platform: 'linkedin', url: 'https://linkedin.com/company/akarorme' },
  ],
  updatedAt: new Date().toISOString(),
};

export async function getPersistedSettings(): Promise<SiteSettings> {
  const data = await readBlob<SiteSettings>(BLOB.settings);
  return data ?? DEFAULT_SETTINGS;
}

export async function updatePersistedSettings(
  data: Partial<SiteSettings>,
): Promise<SiteSettings> {
  const current = await getPersistedSettings();
  const updated = { ...current, ...data, updatedAt: new Date().toISOString() };
  await writeBlob(BLOB.settings, updated);
  return updated;
}
