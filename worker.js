import {membersRoute,mergedMembers,profileFor} from './members/server.mjs';
import {memberFromMap} from './members/model.mjs';
import {experimentRoute,mixProfile} from './mixes/server.mjs';
import {arm,runAlarm} from './push/scheduler.mjs';
import {notificationRoute,markAchievementSave,reconcileProgress,drainAuthorized} from './push/server.mjs';
// SLR live-data Worker — reads Notion data AND writes new sessions
// NOTION_TOKEN stored as encrypted Cloudflare secret

const DS = {
  strains:  "90289161-102c-4070-9fcf-1805edcd28c1",
  batches:  "eab15a0d-95a3-4695-b106-62a1e52e312b",
  sessions: "1fa2f04b-41fe-4de5-bc28-9f3c432d1234",
  invites:  "ea3be0a8-c8f9-4857-bc1f-3c0ae6399cfb",
  terpenes: "84f1093f-2e26-4aae-8aa1-315896716d2d",
};

const NOTION_VERSION = "2025-09-03";
const FILE_NOTION_VERSION = "2026-03-11";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// In-memory cache — re-checks Notion at most once every 60s regardless of traffic.
// Each active code maps to the member named in its Given To field.
let _memberCache = { members: null, ts: 0 };

async function activeMembers(env, fresh=false, players=false) {
  const token=env.NOTION_TOKEN;
  const FRESH_MS = 60_000;
  if (!fresh && _memberCache.members && (Date.now() - _memberCache.ts) < FRESH_MS) return mergedMembers(env.SLR_PUSH_DB,_memberCache.members,players);

  const pages = await queryAll(DS.invites, token);
  const members = new Map();
  members.reservedNames=new Set(['cyrus','amber','felipe carvalho','piero']);
  for (const page of pages) {
    const assignedName=richText(page,'Given To').trim().normalize('NFKC').toLowerCase();
    if(assignedName)members.reservedNames.add(assignedName);
    if (page.properties?.Status?.select?.name !== "Active") continue;
    const code = title(page, "Code").trim().toUpperCase();
    const name = richText(page, "Given To").trim();
    if (code && name) {
      const identity=String(page.id||'').replace(/-/g,'')+'|'+name.trim().toLowerCase();
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity));
      const subject='slr-'+Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('');
      members.set(code, { name, subject });
    }
  }

  _memberCache = { members, ts: Date.now() };
  return mergedMembers(env.SLR_PUSH_DB,members,players);
}

async function memberForCode(code, env, fresh=false) {
  if (!code) return null;
  return memberFromMap(code,await activeMembers(env,fresh));
}

function codeRejected(cors) {
  return new Response(
    JSON.stringify({ error: "Invalid or revoked invite code.", needsCode: true }),
    { status: 401, headers: { ...cors, "Content-Type": "application/json" } }
  );
}

export default {
  async fetch(request, env) {
    let requestMembers;
    const freshMembers=()=>requestMembers??=activeMembers(env,true,true);
    const membership=await membersRoute(request,env,{authorize:async code=>memberFromMap(code,await freshMembers()),activeMembers:freshMembers});
    if(membership)return membership;
    const notification=await notificationRoute(request,env,code=>memberForCode(code,env,true));
    if(notification)return notification;
    const experiment=await experimentRoute(request,env,{
      activeMembers:()=>activeMembers(env,true),
      loadCatalog:async()=>{
        const [batches,strains]=await Promise.all([queryAll(DS.batches,env.NOTION_TOKEN),queryAll(DS.strains,env.NOTION_TOKEN)]);
        const names=new Map(strains.map(page=>[idToUrl(page.id),title(page,'Name')]));
        return batches.map(page=>({id:idToUrl(page.id),strainId:relation(page,'Strains')[0],name:names.get(relation(page,'Strains')[0]),brand:select(page,'Brand')||'Unknown brand',country:select(page,'Country'),family:globalThis.SLRAchievements.typeFamily(select(page,'Type'))||'Hybrid'})).filter(batch=>batch.name);
      }
    });
    if(experiment)return experiment;
    const requestUrl = new URL(request.url);
    const origin = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    // POST = create a new session in Notion
    if (request.method === "POST") {
      try {
        if (!env.NOTION_TOKEN) throw new Error("NOTION_TOKEN secret is not set");

        if (requestUrl.pathname === "/photo") {
          const contentLength = Number(request.headers.get("content-length") || 0);
          if (contentLength > MAX_PHOTO_BYTES + 64_000) {
            return jsonError("Photo is too large. Choose a photo under 5 MB.", 413, cors);
          }
          const form = await request.formData();
          const member = await memberForCode(form.get("code"), env);
          if (!member) return codeRejected(cors);
          const uploaded = await uploadStrainPhoto(form, env.NOTION_TOKEN, member.name);
          return new Response(JSON.stringify({ ok: true, viewer: member.name, ...uploaded }), {
            headers: { ...cors, "Content-Type": "application/json" },
          });
        }

        const data = await request.json();
        const member = await memberForCode(data.code, env);
        if (!member) {
          return codeRejected(cors);
        }
        const clean = s => String(s ?? "").trim().slice(0, 120);

        // honeypot — bots fill this hidden field, humans never see it
        if (data.website) {
          return new Response(JSON.stringify({ ok: true }), {
            headers: { ...cors, "Content-Type": "application/json" },
          });
        }

        if (data.kind === "strain") {
          const made = await createStrainAndBatch(data, env.NOTION_TOKEN, clean, member.name);
          return new Response(JSON.stringify({ ok: true, viewer: member.name, ...made }), {
            headers: { ...cors, "Content-Type": "application/json" },
          });
        }

        if (data.kind === "historical-rating") {
          if (member.name.trim().toLowerCase() !== "cyrus") {
            return jsonError("Only Cyrus can review historical ratings.", 403, cors);
          }
          const updated = await updateHistoricalSessionRating(data, env.NOTION_TOKEN);
          return new Response(JSON.stringify({ ok: true, viewer: member.name, ...updated }), {
            headers: { ...cors, "Content-Type": "application/json" },
          });
        }

        if(data.kind&&data.kind!=='session')return jsonError('Unknown save type.',400,cors);
        const savedSession=await createSession(data, env.NOTION_TOKEN, member.name);
        await markAchievementSave(env,member.subject,savedSession.id).catch(()=>{});
        return new Response(JSON.stringify({ ok: true, viewer: member.name }), {
          headers: { ...cors, "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: String(err.message || err) }), {
          status: 500,
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }
    }

    // GET = read all data
    try {
      if (!env.NOTION_TOKEN) throw new Error("NOTION_TOKEN secret is not set");

      const url = new URL(request.url);
      const code = url.searchParams.get("code");
      const member = await memberForCode(code, env);
      if (!member) {
        return codeRejected(cors);
      }

      // The Lab only needs the public-facing names of active members. Never
      // return invite codes or the underlying Invite Codes records.
      const activeMemberMap = await activeMembers(env);
      const members = [...new Set([...activeMemberMap.values()].map(entry => entry.name).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b));

      const [strainPages, batchPages, sessionPages, terpenePages] = await Promise.all([
        queryAll(DS.strains, env.NOTION_TOKEN),
        queryAll(DS.batches, env.NOTION_TOKEN),
        queryAll(DS.sessions, env.NOTION_TOKEN),
        queryAll(DS.terpenes, env.NOTION_TOKEN),
      ]);

      const terpeneNames = new Map(terpenePages.map(p => [idToUrl(p.id), title(p, "Name")]));

      const payload = {
        updated: new Date().toISOString(),
        viewer: member.name,
        viewerSubject: member.subject,
        viewerProfile: await profileFor(env.SLR_PUSH_DB,member),
        members,
        strains: strainPages.map(p => ({
          url:       idToUrl(p.id),
          Name:      title(p, "Name"),
          Batches:   relation(p, "Batches"),
          has_image: (p.properties["Photo"]?.files?.length > 0),
          photo:     firstFileUrl(p.properties["Photo"]),
        })),
        batches: batchPages.map(p => ({
          url:    idToUrl(p.id),
          Batch:  title(p, "Batch"),
          Brand:  select(p, "Brand"),
          Type:   select(p, "Type"),
          Country: select(p, "Country"),
          THC:    number(p, "THC %"),
          Terps:  relation(p, "Terpenes").map(url => terpeneNames.get(url)).filter(Boolean).length
            ? relation(p, "Terpenes").map(url => terpeneNames.get(url)).filter(Boolean)
            : multiSelect(p, "Terpenes (ms)"),
          Strain: relation(p, "Strains")[0] || null,
          Date:   dateStart(p, "Purchase Date"),
        })),
        sessions: sessionPages.map(p => ({
          url:       p.id ? idToUrl(p.id) : null,
          Date:      dateStart(p, "Date") || p.created_time || null,
          Batch:     relation(p, "\uD83C\uDF3E Batches"),
          Blazers:   multiSelect(p, "Blazers"),
          OverallRating: sessionRating(p),
          Euphoric:   select(p, "Euphoric"),
          Creative:  select(p, "Creative"),
          Focused:   select(p, "Focused"),
          Social:    select(p, "Social"),
          Giggly:    select(p, "Giggly"),
          Energized: select(p, "Energized"),
          Relaxed:   select(p, "Relaxed"),
          MotivatedLegacy: select(p, "Motivated"),
          CouchLocked: select(p, "Couch-Locked"),
          Sleepy:    select(p, "Sleepy"),
          Hungry:    select(p, "Hungry"),
          Anxious:   select(p, "Anxious"),
          Paranoid:  select(p, "Paranoid"),
          Washed:    select(p, "Washed"),
          KnockedOut: select(p, "KO'd"),
          Dizzy:     select(p, "Dizzy"),
          Headache:  select(p, "Headache"),
        })),
        terpenes: terpenePages.map(p => ({ url: idToUrl(p.id), Name: title(p, "Name") })).filter(t => t.Name),
      };

      try{Object.assign(payload,await mixProfile(env.SLR_PUSH_DB,member,activeMemberMap));}catch{payload.mixesUnavailable=true;}
      const reconciled=await reconcileProgress(env,member,payload).catch(()=>false);
      // Reconciliation can add a confirmed unlock to History during this read.
      if(reconciled&&env.SLR_PUSH_DB&&!payload.mixesUnavailable){try{payload.rewardHistory=(await env.SLR_PUSH_DB.prepare('SELECT badge_id AS badgeId,rank,xp,created FROM slr_reward_history WHERE subject=? ORDER BY created DESC,badge_id LIMIT 50').bind(member.subject).all()).results;}catch{}}
      return new Response(JSON.stringify(payload), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err.message || err) }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }
  },

};

function jsonError(message, status, cors) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function firstFileUrl(property) {
  const file = property?.files?.[0];
  if (!file) return null;
  return file.type === "file" ? file.file?.url ?? null : file.external?.url ?? null;
}

// ---- Upload or replace a Strain photo in Notion ----
async function uploadStrainPhoto(form, token, memberName) {
  const strainId = urlToPageId(String(form.get("strainUrl") || ""));
  const replace = String(form.get("replace") || "") === "true";
  const photo = form.get("photo");

  if (!(photo instanceof File) || photo.size === 0) throw new Error("Choose a photo first");
  if (photo.size > MAX_PHOTO_BYTES) throw new Error("Photo is too large. Choose a photo under 5 MB.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
    throw new Error("Photo must be a JPEG, PNG or WebP image");
  }

  const strainPages = await queryAll(DS.strains, token);
  const strain = strainPages.find(page => String(page.id).replace(/-/g, "") === strainId.replace(/-/g, ""));
  if (!strain) throw new Error("Strain not found");

  const hasExistingPhoto = (strain.properties?.Photo?.files?.length || 0) > 0;
  if (hasExistingPhoto && !replace) throw new Error("This strain already has a photo");
  if (hasExistingPhoto && memberName.trim().toLowerCase() !== "cyrus") {
    throw new Error("Only Cyrus can replace an existing strain photo");
  }

  const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
  const filename = `slr-${strainId.replace(/-/g, "")}.${extension}`;
  const headers = {
    "Authorization": "Bearer " + token,
    "Notion-Version": FILE_NOTION_VERSION,
  };

  const createResponse = await fetch("https://api.notion.com/v1/file_uploads", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "single_part", filename, content_type: photo.type }),
  });
  if (!createResponse.ok) {
    throw new Error("Notion photo setup " + createResponse.status + ": " + (await createResponse.text()).slice(0, 300));
  }
  const fileUpload = await createResponse.json();

  const outbound = new FormData();
  outbound.append("file", photo, filename);
  const sendResponse = await fetch(`https://api.notion.com/v1/file_uploads/${fileUpload.id}/send`, {
    method: "POST",
    headers,
    body: outbound,
  });
  if (!sendResponse.ok) {
    throw new Error("Notion photo upload " + sendResponse.status + ": " + (await sendResponse.text()).slice(0, 300));
  }

  const updateResponse = await fetch(`https://api.notion.com/v1/pages/${strainId}`, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      properties: {
        "Photo": {
          type: "files",
          files: [{ type: "file_upload", file_upload: { id: fileUpload.id }, name: filename }],
        },
      },
    }),
  });
  if (!updateResponse.ok) {
    throw new Error("Notion photo attach " + updateResponse.status + ": " + (await updateResponse.text()).slice(0, 300));
  }
  const updated = await updateResponse.json();
  return {
    strainId,
    replaced: hasExistingPhoto,
    photo: firstFileUrl(updated.properties?.Photo),
  };
}

// ---- Write a new session to Notion ----
async function createSession(data, token, memberName) {
  function urlToId(url) {
    const hex = url.split('/').pop();
    return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
  }

  const effect = value => ["-", "🟢", "🟢🟢"].includes(value) ? value : "-";
  const sideEffect = value => ["-", "🔴", "🔴🔴"].includes(value) ? value : "-";
  const overall = data.OverallRating == null || data.OverallRating === "" ? null : Number(data.OverallRating);
  if (overall != null && (!Number.isInteger(overall) || overall < 1 || overall > 5)) {
    throw new Error("Overall Rating must be a whole number from 1 to 5");
  }

  const properties = {
    "🌾 Batches": { relation: [{ id: urlToId(data.batchUrl) }] },
    "Blazers": { multi_select: [{ name: memberName }] },
    "Date": { date: { start: new Date().toISOString() } },
    "Euphoric":   { select: { name: effect(data.Euphoric) } },
    "Focused":    { select: { name: effect(data.Focused) } },
    "Creative":   { select: { name: effect(data.Creative) } },
    "Social":     { select: { name: effect(data.Social) } },
    "Giggly":     { select: { name: effect(data.Giggly) } },
    "Energized":  { select: { name: effect(data.Energized) } },
    "Relaxed":    { select: { name: effect(data.Relaxed) } },
    "Couch-Locked": { select: { name: effect(data.CouchLocked) } },
    "Sleepy":     { select: { name: effect(data.Sleepy) } },
    "Hungry":     { select: { name: effect(data.Hungry) } },
    "Anxious":    { select: { name: sideEffect(data.Anxious) } },
    "Paranoid":   { select: { name: sideEffect(data.Paranoid) } },
    "Washed":     { select: { name: sideEffect(data.Washed) } },
    "KO'd":       { select: { name: sideEffect(data.KnockedOut) } },
    "Dizzy":      { select: { name: sideEffect(data.Dizzy) } },
    "Headache":   { select: { name: sideEffect(data.Headache) } },
  };
  if (overall != null) properties["Rating"] = { number: overall };

  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + token,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { type: "data_source_id", data_source_id: DS.sessions },
      properties,
    }),
  });

  if (!r.ok) throw new Error("Notion write " + r.status + ": " + (await r.text()).slice(0, 200));
  return await r.json();
}

// ---- Apply one reviewed Overall rating to an existing historical Session ----
// The rating belongs to the Session itself. A shared Cyrus + Amber Session stays
// one record, so the same rating appears on both profiles without duplication.
async function updateHistoricalSessionRating(data, token) {
  const sessionId = urlToPageId(String(data.sessionUrl || ""));
  const overall = data.OverallRating == null || data.OverallRating === "" ? null : Number(data.OverallRating);
  if (overall != null && (!Number.isInteger(overall) || overall < 1 || overall > 5)) {
    throw new Error("Overall Rating must be a whole number from 1 to 5");
  }

  const sessionPages = await queryAll(DS.sessions, token);
  const session = sessionPages.find(page => String(page.id).replace(/-/g, "") === sessionId.replace(/-/g, ""));
  if (!session) throw new Error("Historical Session not found");

  const response = await fetch(`https://api.notion.com/v1/pages/${sessionId}`, {
    method: "PATCH",
    headers: {
      "Authorization": "Bearer " + token,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ properties: { "Rating": { number: overall } } }),
  });
  if (!response.ok) {
    throw new Error("Notion historical rating update " + response.status + ": " + (await response.text()).slice(0, 200));
  }

  return {
    sessionUrl: idToUrl(session.id),
    OverallRating: overall,
    Blazers: multiSelect(session, "Blazers"),
    Date: dateStart(session, "Date") || session.created_time || null,
  };
}

// ---- Notion query with pagination ----
async function queryAll(dataSourceId, token) {
  const out = [];
  let cursor;
  do {
    const body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    const r = await fetch("https://api.notion.com/v1/data_sources/" + dataSourceId + "/query", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error("Notion " + r.status + " on " + dataSourceId + ": " + (await r.text()).slice(0, 300));
    const j = await r.json();
    out.push(...(j.results || []));
    cursor = j.has_more ? j.next_cursor : undefined;
  } while (cursor);
  return out;
}

function idToUrl(id)   { return "https://app.notion.com/" + String(id).replace(/-/g, ""); }
function prop(p, name) { return (p.properties && p.properties[name]) || null; }
function title(p, n)       { const v = prop(p,n); return v?.title?.map(t=>t.plain_text).join("") ?? ""; }
function richText(p, n)    { const v = prop(p,n); return v?.rich_text?.map(t=>t.plain_text).join("") ?? ""; }
function select(p, n)      { const v = prop(p,n); return v?.select?.name ?? null; }
function multiSelect(p, n) { const v = prop(p,n); return v?.multi_select?.map(o=>o.name) ?? []; }
// Notion renamed the numeric property to Rating; keep the API's OverallRating contract.
// Prefer the current property even when blank, so an intentional clear stays unrated.
function sessionRating(p) {
  return number(p, Object.prototype.hasOwnProperty.call(p.properties || {}, "Rating") ? "Rating" : "Overall Rating");
}
function number(p, n)      { const v = prop(p,n); return v?.number ?? null; }
function dateStart(p, n)   { const v = prop(p,n); return v?.date?.start ?? null; }
function relation(p, n)    { const v = prop(p,n); return v?.relation?.map(r=>idToUrl(r.id)) ?? []; }

// ============================================================
//  ADD STRAIN  —  paste this into worker.js
//  Creates a Strain (if new) + a Batch, and links them.
//  Verified against the live Notion schema on 2026-08-14.
// ============================================================

// Brand -> short code used in batch names ("Orange Bellini | MAV | 29")
const BRAND_CODE = {
  "Maven": "MAV",
  "Oakfruitland": "OFL",
  "Traditional": "TRAD",
  "CAM": "CAM",
  "Pure Beauty": "PB",
  "Humbolt Farms": "HUM",
  "Jet Set": "JS",
  "KHYRS": "KHRY",
  "Delighted": "DEL",
  "Connected": "CON",
  "Claybourne": "CLB",
  "Zombi": "ZOM",
  "Fig Farms": "FF",
  "UpNorth": "UN",
  "Alien Labs": "AL",
  "Revelry": "REV",
  "Broccoli": "BRO",
  "Sluggers": "SLG",
  "LOLO": "LOLO",
  "CDB": "CDB",
};

function brandCode(brand) {
  if (BRAND_CODE[brand]) return BRAND_CODE[brand];
  // new brand: first 3 letters, uppercase, letters only
  return brand.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase() || "NEW";
}

// Names are suggestions, not identity. Resolve against canonical batch brands.
function matchingStrainTarget(data, strainName, brand, strains, batches) {
  const key=value=>String(value||'').trim().toLowerCase();
  const sameName=strains.filter(page=>key(title(page,'Name'))===key(strainName));
  const brandsFor=id=>batches.filter(page=>relation(page,'Strains').includes(idToUrl(id))).map(page=>key(select(page,'Brand'))).filter(Boolean);
  if(data.existingStrainUrl){
    const id=urlToPageId(data.existingStrainUrl);
    const chosen=sameName.find(page=>idToUrl(page.id)===idToUrl(id));
    if(!chosen)throw new Error('That strain no longer matches. Reopen Add Strain and choose again.');
    if(brandsFor(chosen.id).some(value=>value!==key(brand)))throw new Error('Different brands must use separate strains. Choose Create separate strain.');
    return chosen.id;
  }
  if(data.createSeparate===true)return null;
  // Older clients may omit the choice. Never attach a different brand by name.
  const matches=sameName.filter(page=>{const brands=brandsFor(page.id);return brands.length&&brands.every(value=>value===key(brand));});
  return matches.length===1?matches[0].id:null;
}

async function createStrainAndBatch(data, token, clean, memberName) {
  const strainName = clean(data.strainName);
  const typeIn     = String(data.type || "").trim();
  const whoIn      = clean(memberName);

  if (!strainName) throw new Error("Strain name is required");
  if (!["Sativa", "Hybrid-S", "Hybrid", "Hybrid-I", "Indica"].includes(typeIn)) {
    throw new Error("Type must be Sativa, Hybrid-S, Hybrid, Hybrid-I or Indica");
  }

  // THC: user types 29 (meaning 29%). Notion stores it as a DECIMAL (0.29).
  const thcNum = Number(data.thc);
  if (!isFinite(thcNum) || thcNum <= 0 || thcNum > 100) {
    throw new Error("THC % must be a number between 0 and 100");
  }
  const thcDecimal = Math.round(thcNum * 100) / 10000; // 29 -> 0.29
  const thcLabel   = Math.round(thcNum);              // 29 -> "29" for the name

  const enteredBrand=clean(data.brand);
  if(!enteredBrand)throw new Error("Brand is required");
  const [strainPages,batchPages]=await Promise.all([queryAll(DS.strains,token),queryAll(DS.batches,token)]);
  const brand=batchPages.map(page=>select(page,'Brand')).find(value=>value?.trim().toLowerCase()===enteredBrand.toLowerCase())||enteredBrand;
  if (!brand) throw new Error("Brand is required");

  // 1. Only reuse an explicit or unambiguous same-brand entry.
  let strainId = matchingStrainTarget(data,strainName,brand,strainPages,batchPages);
  if (!strainId) {
    const rs = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { type: "data_source_id", data_source_id: DS.strains },
        properties: {
          "Name": { title: [{ text: { content: strainName } }] },
        },
      }),
    });
    if (!rs.ok) throw new Error(`Strain write ${rs.status}: ${(await rs.text()).slice(0, 300)}`);
    strainId = (await rs.json()).id;
  }

  // 2. Create the batch and link it to the strain.
  const batchName = `${strainName} | ${brandCode(brand)} | ${thcLabel}`;
  const today     = new Date().toISOString().slice(0, 10);

  const batchProps = {
    "Batch":  { title: [{ text: { content: batchName } }] },
    "Brand":  { select: { name: brand } },   // Notion auto-creates unknown options
    "Type":   { select: { name: typeIn } },
    "THC %":  { number: thcDecimal },
    "Strains": { relation: [{ id: strainId }] },
    "Purchase Date": { date: { start: today } },
  };

  const country = String(data.country || "").trim();
  const allowedCountries = new Set(["🇩🇪", "🇺🇸", "🇹🇭", "🇳🇱", "🇪🇸"]);
  if (country) {
    if (!allowedCountries.has(country)) throw new Error("Country must be one of the listed choices");
    batchProps["Country"] = { select: { name: country } };
  }

  const terpUrls = Array.isArray(data.terpUrls) ? data.terpUrls.slice(0, 12) : [];
  if (terpUrls.length) {
    batchProps["Terpenes"] = { relation: terpUrls.map(url => ({ id: urlToPageId(url) })) };
  }

  const rb = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + token,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { type: "data_source_id", data_source_id: DS.batches },
      properties: batchProps,
    }),
  });
  if (!rb.ok) throw new Error(`Batch write ${rb.status}: ${(await rb.text()).slice(0, 300)}`);
  const batch = await rb.json();

  return { strainId, batchId: batch.id, batchName, addedBy: whoIn };
}

function urlToPageId(url) {
  const hex = String(url || "").split('/').pop().replace(/-/g, "");
  if (!/^[0-9a-f]{32}$/i.test(hex)) throw new Error("Invalid terpene reference");
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
}

// Internal Durable Object namespace only; no public alarm or arbitrary emitter route.
export class SLRDeliveryScheduler {
  constructor(state,env){this.state=state;this.env=env;}
  async fetch(request){
    if(request.method!=='POST'||new URL(request.url).pathname!=='/kick')return new Response(null,{status:404});
    if(this.env.SLR_PUSH_DELIVERY_ENABLED==='on')await arm(this.state.storage);
    return new Response(null,{status:204});
  }
  async alarm(){await runAlarm(this.state.storage,this.env,async()=>drainAuthorized(this.env,await activeMembers(this.env,true)));}
}
