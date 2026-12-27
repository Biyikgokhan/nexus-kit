// SPDX-License-Identifier: Apache-2.0
import {actionFor,controlsFor,player} from './experience.js';
// Shared by both exporters, the standalone build and the visitor UI.
export function safeUrl(value) {
  if (typeof value !== 'string' || !/^https:\/\/[^/?#@]+(?:[/?#]|$)/.test(value) ||
      /[\s\\\x00-\x1f\x7f]/.test(value) || value.length > 500) return null;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && u.href.length <= 500 ? u.href : null;
  } catch { return null; }
}

export function https(value) {
  const url = safeUrl(value);
  if (!url) throw Error('Use an HTTPS URL without credentials (max 500 characters).');
  return url;
}

export function collectLinks(links = [], items = []) {
  if (!Array.isArray(links) || !Array.isArray(items)) throw Error('Expected lists of links and items.');
  const unique = new Map();
  function add(object, relation, url) {
    if (!['portal','reference'].includes(relation)) throw Error('Expected portal or reference.');
    const link = {object:String(object || '').slice(0,80), relation, url:https(url)};
    unique.set(JSON.stringify(link), link);
  }
  for (const l of links) {
    if (l.url && l.target && https(l.url)!==https(l.target)) throw Error('Conflicting link destinations.');
    add(l.object, l.relation ?? 'portal', l.url ?? l.target);
  }
  for (const o of items) if (o.target) add(o.label || o.type, 'portal', o.target);
  return Array.from(unique.values());
}

// Stories are an optional site feature. No shop URL or extra field enters room.items.
export function storiesFor(stories = [], items) {
  if (!Array.isArray(stories) || stories.length > 24) throw Error('Expected up to 24 stories.');
  const seen = new Set();
  const required = (value, limit) => {
    if (typeof value !== 'string' || !value.trim() || value.length > limit)
      throw Error('Expected public story text or product disclosure (1–' + limit + ' characters).');
    return value.trim();
  };
  return stories.map(({id, text, prop, product, action, music}) => {
    const matches = items.filter(o => o.id === id);
    if (typeof id !== 'string' || !id || seen.has(id) || matches.length !== 1)
      throw Error('Each story needs a unique, matching object id.');
    seen.add(id);
    const story = {id, text:required(text,600)};
    if(actionFor(action)!=='story')story.action=action;
    if(action==='music')story.music=player(music).url;
    if (prop != null) {
      if (matches[0].type !== 'table' || !['speaker','interface','printer'].includes(prop))
        throw Error('A speaker, interface or printer needs a table.');
      story.prop = prop;
    }
    if (product != null) {
      if (matches[0].target || matches[0].type === 'portal') throw Error('Keep products separate from portals.');
      story.product = {url:https(product.url), disclosure:required(product.disclosure,160)};
    }
    return story;
  });
}

// Only fields used by the page may enter the bundled JavaScript.
export function publicPlace(place) {
  const {id,name,kind,url,description,language,palette,room,links,stories,translations} = place;
  const items = room.items.map(({id,type,x,z,label,target},i) => ({
    id:String(id ?? i), type, x, z, label:String(label || '').slice(0,80), target:target ? https(target) : ''
  }));
  if (new Set(items.map(o=>o.id)).size !== items.length || items.some(o=>!o.id || o.id.length>40))
    throw Error('Use unique object ids of 1–40 characters.');
  const clean = {
    id, name, kind, url:https(url), description,
    language:language === 'tr' ? 'tr' : 'en',
    palette:{accent:typeof palette?.accent === 'string' && /^#[a-f0-9]{6}$/i.test(palette.accent) ? palette.accent : '#e8ad72'},
    room:{width:room.width,depth:room.depth,items},
    controls:controlsFor(place.controls),
    links:collectLinks(links), stories:storiesFor(stories,items),
    geometry:'photo-sketch-and-owner-layout-interpretation'
  };
  if (translations) {
    clean.translations = {};
    for (const lang of ['tr','en']) {
      const t = translations[lang];
      if (t && typeof t === 'object') clean.translations[lang] = {
        name:String(t.name || name).slice(0,70), description:String(t.description || description).slice(0,600)
      };
    }
  }
  return clean;
}
