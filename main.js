'use strict';

const $ = id => document.getElementById(id);
const KEY = 'izumi_yoshinoya_v002';

let data, dialogue, visits = [],
    currentProposal = null,
    editingId = null,
    formProposal = null,
    lastLine = null,
    portraitToken = 0,
    storageWarning = '';

const pick = array =>
  array[Math.floor(Math.random() * array.length)];

const node = (tag, text, className) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const menuById = id =>
  data.menus.find(m => m.id === id);

const friendship = () =>
  visits.reduce((sum, v) =>
    sum + 10 + (
      v.proposalId &&
      v.items.some(i => i.menuId === v.proposalId)
      ? 5 : 0
    ), 0);

const level = () =>
  Math.floor(friendship() / 100) + 1;


// Status

function status(message = '') {
  $('status').textContent =
    [message, storageWarning].filter(Boolean).join('\n');

  $('status').hidden = !$('status').textContent;
}


// Save data

function loadVisits() {
  try {
    const raw = localStorage.getItem(KEY);

    if (raw) {
      const value = JSON.parse(raw);

      if (!Array.isArray(value.visits)) {
        throw new Error('invalid save');
      }

      visits = value.visits;
    }

  } catch (e) {
    storageWarning =
      '保存データを読み込めません。既存データ保護のため、この状態では保存できません。';

    console.error(e);
    return false;
  }

  return true;
}

let canSave = true;

function persist(next) {
  if (!canSave) {
    status('保存できません。');
    return false;
  }

  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 1,
        visits: next
      })
    );

    visits = next;
    return true;

  } catch (e) {
    status('保存に失敗しました。入力内容はそのままです。');
    return false;
  }
}


// Character portrait

function showPortrait(path) {
  const token = ++portraitToken;
  const img = $('portrait');

  img.hidden = true;
  $('portrait-placeholder').hidden = false;

  img.removeAttribute('src');

  if (!path) return;

  const loader = new Image();

  loader.onload = () => {
    if (token !== portraitToken) return;

    img.src = loader.src;
    img.hidden = false;

    $('portrait-placeholder').hidden = true;
  };

  loader.onerror = () => {};

  loader.src = new URL(
    path,
    document.baseURI
  ).href;
}


// Dialogue

function speak(trigger, vars = {}) {

  const line = $('line');
  const special = trigger === 'secret_negidaku';
  line.style.whiteSpace = special ? 'pre-wrap' : '';

  const candidates = dialogue.groups.flatMap(g =>
    (g.minLevel || 1) <= level()
      ? g.lines.filter(l =>
          l.trigger === trigger &&
          (l.minLevel || 1) <= level() &&
          (!l.menuId || l.menuId === vars.menuId)
        ).map(l => ({ g, l }))
      : []
  );

  const specific =
    candidates.filter(x => x.l.menuId);

  const pool =
    specific.length ? specific : candidates;

  const other =
    pool.filter(x => x.l.id !== lastLine);

  const chosen =
    pick(special ? pool : (other.length ? other : pool));

  if (!chosen) {
    $('line').textContent =
      trigger === 'proposal'
        ? `今日は「${vars.menu}」なんてどうだい？`
        : '…';

    showPortrait(null);
    return;
  }

  lastLine = chosen.l.id;

  $('line').textContent =
    chosen.l.text.replaceAll(
      '{menu}',
      vars.menu || ''
    );

  showPortrait(chosen.g.portrait);
}


// Navigation

function showPage(id) {

  document.querySelectorAll('.page')
    .forEach(el => {
      el.hidden = el.id !== id;
    });

  document.querySelectorAll('nav button')
    .forEach(b => {
      if (b.dataset.page === id) {
        b.setAttribute('aria-current', 'page');
      } else {
        b.removeAttribute('aria-current');
      }
    });

  window.scrollTo(0, 0);
}


// Friendship and statistics

function updateStats() {

  const pts = friendship();

  $('level').textContent =
    `友好度 Lv.${level()}`;

  $('points').textContent =
    `${pts % 100} / 100`;

  $('friend-progress').value =
    pts % 100;

  $('visit-count').textContent =
    `${visits.length} 回`;

  $('menu-count').textContent =
    `${new Set(
      visits.flatMap(v =>
        v.items.map(i => i.menuId)
      )
    ).size} 種類`;
}


// Menu dictionary

function renderDictionary() {

  const list = $('menu-list');
  list.replaceChildren();

  const counts = new Map();

  visits.forEach(v =>
    v.items.forEach(i =>
      counts.set(
        i.menuId,
        (counts.get(i.menuId) || 0) + i.qty
      )
    )
  );

  data.menus.forEach(m => {

    const card =
      node('article', undefined, 'panel menu-card');

    const title =
      node('div', undefined, 'between');

    title.append(
      node('h3', m.name),
      node(
        'small',
        m.active ? '販売中（仮）' : '販売終了'
      )
    );

    card.append(
      title,
      node(
        'p',
        `注文数：${counts.get(m.id) || 0} 点`
      ),
      node('p', window.menuBudget.label(m), 'menu-price')
    );

    if (m.description) {
      card.append(node('p', m.description));
    }

    list.append(card);
  });
}


// Visit history

function renderHistory() {

  const list = $('history');
  list.replaceChildren();

  if (!visits.length) {
    list.append(
      node(
        'p',
        'まだ来店記録はないよ。',
        'muted'
      )
    );
    return;
  }

  [...visits].reverse().forEach(v => {

    const card =
      node('article', undefined, 'panel');

    card.append(
      node(
        'h3',
        `${v.date}${v.store ? ' / ' + v.store : ''}`
      )
    );

    const items =
      node('ul', undefined, 'history-items');

    v.items.forEach(i =>
      items.append(
        node(
          'li',
          `${menuById(i.menuId)?.name || i.name || i.menuId} × ${i.qty}`
        )
      )
    );

    card.append(items);

    if (v.review) {
      card.append(node('p', v.review));
    }

    if (
      v.proposalId &&
      v.items.some(i => i.menuId === v.proposalId)
    ) {
      card.append(
        node('small', '泉の提案を採用')
      );
    }

    const actions =
      node('div', undefined, 'history-actions');

    const edit =
      node('button', '編集', 'quiet');

    edit.type = 'button';

    edit.onclick = () => {
      loadForm(v);
      showPage('records');
    };

    const del =
      node('button', '削除', 'quiet');

    del.type = 'button';

    del.onclick = () => {

      if (!confirm('この来店記録を削除する？')) {
        return;
      }

      if (persist(visits.filter(x => x.id !== v.id))) {

        if (editingId === v.id) {
          loadForm();
        }

        refresh();
        speak('greeting');
        status('記録を削除しました。');
      }
    };

    actions.append(edit, del);
    card.append(actions);
    list.append(card);
  });
}


function refresh() {
  updateStats();
  renderDictionary();
  renderHistory();
}


function option(value, text) {
  const o = node('option', text);
  o.value = value;
  return o;
}


// Order item

function addItem(id = '', qty = 1) {

  const row =
    node('div', undefined, 'order-row');

  const select = node('select');

  select.setAttribute('aria-label', '商品');
  select.required = true;

  select.append(option('', '商品を選択'));

  data.menus
    .filter(m => m.active || m.id === id)
    .forEach(m =>
      select.append(option(m.id, m.name + ' / ' + window.menuBudget.label(m)))
    );

  if (id && !menuById(id)) {
    select.append(option(id, id + '（旧商品）'));
  }

  select.value = id;

  const amount = node('input');

  amount.type = 'number';
  amount.min = '1';
  amount.max = '99';
  amount.step = '1';
  amount.value = qty;
  amount.required = true;

  amount.setAttribute('aria-label', '数量');

  const remove = node('button', '×');

  remove.type = 'button';

  remove.setAttribute(
    'aria-label',
    '商品を削除'
  );

  remove.onclick = () => {

    if ($('order-items').children.length > 1) {
      row.remove();
    } else {
      select.value = '';
      amount.value = 1;
    }
  };

  row.append(select, amount, remove);
  $('order-items').append(row);
}


// Visit form

function loadForm(v = null, proposal = null) {

  editingId = v?.id || null;

  formProposal =
    v?.proposalId || proposal || null;

  $('visit-date').value =
    v?.date || today();

  $('visit-date').max = today();

  $('store').value = v?.store || '';
  $('review').value = v?.review || '';

  $('order-items').replaceChildren();

  if (v) {
    v.items.forEach(i =>
      addItem(i.menuId, i.qty)
    );
  } else {
    addItem(proposal || '');
  }

  $('adopted-info').hidden = !formProposal;

  $('adopted-info').textContent =
    formProposal
      ? `提案：${menuById(formProposal)?.name || formProposal}（実際に注文した場合に採用として記録）`
      : '';

  $('save-visit').textContent =
    editingId ? '変更を保存' : '来店を保存';

  $('cancel-edit').hidden = !editingId;
}


// Menu proposal

function readBudget() {
  return window.menuBudget.parse($('budget-enabled').checked, $('budget-limit').value);
}

function proposalPool(limit) {
  return window.menuBudget.pool(data.menus, $('category').value, limit, id => window.menuPreferences.allows(id));
}

function updateBudget() {
  const enabled = $('budget-enabled').checked;
  $('budget-limit').disabled = !enabled;
  const b = readBudget();
  const pool = b.ok ? proposalPool(b.limit) : [];
  $('budget-info').textContent = !b.ok ? '1〜1,000,000円の整数を入力してください。' :
    '提案対象：' + pool.length + '種類' + (enabled ? '（予算内・価格登録済み）' : '');
  if(currentProposal && !pool.some(m=>m.id===currentProposal.id)){
    currentProposal=null;
    $('proposal').hidden=true;
    speak('greeting');
  }else if(currentProposal){
    renderProposalPrice(b.limit);
  }
}

function renderProposalPrice(limit) {
  $('proposal-price').textContent = window.menuBudget.label(currentProposal);
  $('proposal-remaining').textContent = limit===null ? '' : '予算残り：' + window.menuBudget.yen(limit-currentProposal.price);
  $('proposal-remaining').hidden = limit===null;
}

function draw() {

  const budget = readBudget();
  if (!budget.ok) {
    currentProposal = null;
    $('proposal').hidden = true;
    status('予算を1〜1,000,000円の整数で入力してください。');
    return;
  }
  const pool = proposalPool(budget.limit);

  if (!pool.length) {
    currentProposal = null;
    $('proposal').hidden = true;

    status(budget.limit===null ? 'このカテゴリには提案できる商品がありません。' : '予算内で提案できる商品がありません。予算やカテゴリ、食事制限を確認してください。');

    return;
  }

  status();

  currentProposal = pick(pool);

  $('proposal-name').textContent =
    currentProposal.name;

  renderProposalPrice(budget.limit);
  $('proposal').hidden = false;

  const event = currentProposal.id === 'omori_negidaku_gyoku';
  speak(event ? 'secret_negidaku' : 'proposal', {
    menu: currentProposal.name,
    menuId: currentProposal.id
  });
  if (event) $('line').scrollIntoView({block: 'start', behavior: 'instant'});
}


// Save visit

function saveVisit(e) {

  e.preventDefault();

  const combined = new Map();

  for (const row of $('order-items').children) {

    const id =
      row.querySelector('select').value;

    const qty =
      Number(row.querySelector('input').value);

    if (
      !id ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 99
    ) {
      status('商品と数量を確認してください。');
      return;
    }

    combined.set(
      id,
      (combined.get(id) || 0) + qty
    );
  }

  if ([...combined.values()].some(q => q > 99)) {
    status('同じ商品の合計数量は99以下にしてください。');
    return;
  }

  const old =
    visits.find(v => v.id === editingId);

  const record = {
    id: editingId || crypto.randomUUID(),

    date: $('visit-date').value,
    store: $('store').value.trim(),
    review: $('review').value.trim(),

    proposalId: formProposal,

    items: [...combined].map(([menuId, qty]) => ({
      menuId,
      qty,

      name:
        menuById(menuId)?.name ||
        old?.items.find(i => i.menuId === menuId)?.name ||
        menuId
    }))
  };

  const next = editingId
    ? visits.map(v =>
        v.id === editingId ? record : v
      )
    : [...visits, record];

  if (!persist(next)) return;

  loadForm();

  currentProposal = null;
  $('proposal').hidden = true;

  refresh();
  showPage('home');
  speak('record');

  status('来店記録を保存しました。');
}


// Export

function exportRecords() {

  const blob = new Blob(
    [
      JSON.stringify({
        version: 1,
        visits
      }, null, 2)
    ],
    {
      type: 'application/json'
    }
  );

  const href = URL.createObjectURL(blob);

  const a = node('a');

  a.href = href;
  a.download = `izumi-records-${today()}.json`;

  document.body.append(a);
  a.click();
  a.remove();

  setTimeout(
    () => URL.revokeObjectURL(href),
    1000
  );
}


// JSON loader

async function getJSON(path) {

  const res = await fetch(
    path,
    { cache: 'no-cache' }
  );

  if (!res.ok) {
    throw new Error(
      `${path}: HTTP ${res.status}`
    );
  }

  return res.json();
}


// Initialization

async function init() {

  try {

    [data, dialogue] = await Promise.all([
      getJSON('./data/menus.json?v=011'),
      getJSON('./data/dialogue.json?v=011')
    ]);

    if (
      !Array.isArray(data.categories) ||
      !Array.isArray(data.menus) ||
      !Array.isArray(dialogue.groups)
    ) {
      throw new Error('JSON structure');
    }

    canSave = loadVisits();

window.menuPreferences.init(data, updateBudget);

    $('category').append(
      option('all', '全メニュー'),
      option('main', 'メイン料理のみ')
    );

    data.categories.forEach(c =>
      $('category').append(
        option(c.id, c.name)
      )
    );

    $('budget-enabled').addEventListener('change', updateBudget);
    $('budget-limit').addEventListener('input', updateBudget);
    $('category').addEventListener('change', updateBudget);
    updateBudget();
    loadForm();
    refresh();
    speak('greeting');

    $('draw').disabled = false;
    $('talk').disabled = false;
    $('save-visit').disabled = !canSave;

    $('talk').onclick =
      () => speak('talk');

    $('draw').onclick = draw;

    $('accept').onclick = () => {

      if (!currentProposal) return;

      if (
        editingId &&
        !confirm('編集中の記録を閉じて新しい来店を入力する？')
      ) {
        return;
      }

      loadForm(null, currentProposal.id);
      showPage('records');
    };

    $('add-item').onclick =
      () => addItem();

    $('cancel-edit').onclick =
      () => loadForm();

    $('visit-form').onsubmit = saveVisit;

    $('export').onclick = exportRecords;

    status();

  } catch (e) {

    console.error(e);

    status(
      'データを読み込めませんでした。dataフォルダのファイル名とJSONの書式を確認してください。'
    );
  }
}


document.querySelectorAll('nav button')
  .forEach(b => {
    b.onclick = () => showPage(b.dataset.page);
  });

init();
