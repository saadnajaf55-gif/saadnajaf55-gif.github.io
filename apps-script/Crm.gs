// Install with Code.gs and the generated Config.gs. Only the owner runs migrateCrm_.
const CRM_HEADERS = [
  'Enquiry type','Original landing page','Conversion page','Referring domain',
  'Traffic source','Traffic medium','Campaign name','Campaign ID','Ad group ID',
  'Keyword','Match type','Device','Network','Creative ID','GCLID','GBRAID','WBRAID',
  'UTM parameters','First touch','Last non-direct touch','Selected service',
  'Package category','Selected package','Target market','Location','Attribution consent',
  'Attribution timestamp (UTC)','Lead status','Qualified date','Proposal date',
  'Won or lost date','Customer value','Currency','Lost reason','Offline conversion import status',
];
const CRM_END = 'AR';
const CRM_RANGE = TABLE + '!J:' + CRM_END;

function migrateCrm_() {
  const {id} = settings_();
  const tabId = PropertiesService.getScriptProperties().getProperty('SHEET_TAB_ID');
  locked_(() => {
    const workbook = Sheets.Spreadsheets.get(id,{fields:'sheets(properties(sheetId,title,gridProperties(columnCount)))'});
    const tab = workbook.sheets.map(sheet=>sheet.properties).find(p=>p.title===TAB_TITLE && String(p.sheetId)===tabId);
    if (!tab) throw new Error('Check workbook and enquiry tab');
    rows_(id);
    const count = tab.gridProperties.columnCount;
    const required = HEADERS.length + CRM_HEADERS.length;
    if (count < required) {
      Sheets.Spreadsheets.batchUpdate({requests:[{appendDimension:{
        sheetId:tab.sheetId,dimension:'COLUMNS',length:required-count,
      }}]},id);
    }
    const existing = Sheets.Spreadsheets.Values.get(id,CRM_RANGE,{valueRenderOption:'FORMULA'}).values || [];
    if (CRM_HEADERS.every((value,i)=>existing[0]?.[i]===value)) return;
    if (existing.some(row=>row.some(value=>value!=='' && value!=null))) throw new Error('CRM columns already in use');
    Sheets.Spreadsheets.Values.update({values:[CRM_HEADERS]},id,TABLE+'!J1:'+CRM_END+'1',{valueInputOption:'RAW'});
  });
}

function crmReady_(id) {
  try {
    const headers = Sheets.Spreadsheets.Values.get(id,TABLE+'!J1:'+CRM_END+'1').values?.[0];
    return CRM_HEADERS.every((value,i)=>headers?.[i]===value);
  } catch (_) { return false; }
}

function exactKeys_(object, keys) {
  return object && typeof object === 'object' && !Array.isArray(object) &&
    Object.keys(object).every(key=>keys.includes(key));
}

function validPath_(value) {
  return typeof value==='string' && value.length<=200 && /^\/(?:[a-z][a-z0-9-]{0,79}\/){0,5}$/.test(value);
}

function validParam_(key,value) {
  if (typeof value!=='string' || value.length>128) return false;
  if (['gclid','gbraid','wbraid'].includes(key)) return /^[A-Za-z0-9][A-Za-z0-9_-]{5,127}$/.test(value) && !/^\d[\d_-]{6,}$/.test(value);
  if (['campaignid','adgroupid','creative'].includes(key)) return /^\d{1,20}$/.test(value);
  if (key==='matchtype') return /^[bep]$/.test(value);
  if (key==='device') return /^[mct]$/.test(value);
  if (key==='network') return /^[a-z]{1,3}$/.test(value);
  return ['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content','keyword'].includes(key)
    && /^[A-Za-z0-9][A-Za-z0-9 _-]{0,79}$/.test(value) && !/\d(?:[ -]?\d){6}/.test(value);
}

function validTouch_(touch,now) {
  return exactKeys_(touch,['time','landing','referrer','params']) &&
    Number.isSafeInteger(touch.time) && touch.time<=now+300000 && touch.time>now-30*86400000 &&
    validPath_(touch.landing) && typeof touch.referrer==='string' && touch.referrer.length<=120 &&
    (!touch.referrer || /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(touch.referrer)) &&
    exactKeys_(touch.params,['gclid','gbraid','wbraid','utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content','campaignid','adgroupid','keyword','matchtype','device','network','creative']) &&
    Object.entries(touch.params).every(([key,value])=>validParam_(key,value));
}

function validateTracking_(raw) {
  if (raw.length>4096) return null;
  let data;
  try { data=JSON.parse(raw); } catch (_) { return null; }
  if (!exactKeys_(data,['type','consent','path','market','location','category','plan','campaign']) ||
      !['contact','meeting'].includes(data.type) || !['granted','denied'].includes(data.consent)) return null;
  if (data.consent==='denied') return exactKeys_(data,['type','consent']) ? data : null;
  if (!validPath_(data.path) || (data.market!=null && !['usa','uk','canada','australia','pakistan'].includes(data.market)) ||
      (data.location!=null && (typeof data.location!=='string' || !/^[a-z][a-z-]{0,48}$/.test(data.location) || !data.path.endsWith('/'+data.location+'/'))) ||
      (data.category!=null && !['web-development','digital-marketing','all-in-one'].includes(data.category)) ||
      (data.plan!=null && (!data.category || !['Starter','Essential','Premium','Elite'].includes(data.plan)))) return null;
  const now=Date.now();
  if (data.campaign && (!exactKeys_(data.campaign,['first','last']) || !validTouch_(data.campaign.first,now) ||
      (data.campaign.last && !validTouch_(data.campaign.last,now)))) return null;
  return data;
}

function crmFields_(data) {
  const tracking = data.tracking || {};
  const first = tracking.campaign?.first;
  const last = tracking.campaign?.last;
  const touch = last || first;
  const p = touch?.params || {};
  const utm = Object.fromEntries(Object.entries(p).filter(([key])=>key.startsWith('utm_')));
  const click = p.gclid || p.gbraid || p.wbraid;
  return [
    tracking.type || 'Legacy',first?.landing || '',tracking.path || '',touch?.referrer || '',
    click ? 'google' : p.utm_source || touch?.referrer || '',click ? 'cpc' : p.utm_medium || '',
    p.utm_campaign || '',p.campaignid || p.utm_id || '',p.adgroupid || '',p.keyword || p.utm_term || '',
    p.matchtype || '',p.device || '',p.network || '',p.creative || '',p.gclid || '',p.gbraid || '',p.wbraid || '',
    Object.keys(utm).length ? JSON.stringify(utm) : '',first ? JSON.stringify(first) : '',last ? JSON.stringify(last) : '',
    data.service,tracking.category || '',tracking.plan || '',tracking.market || '',tracking.location || '',
    tracking.consent || 'unknown',touch ? new Date(touch.time).toISOString() : '',
    'New','','','','','','','',
  ];
}
