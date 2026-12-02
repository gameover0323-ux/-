'use strict';

window.menuPreferences = (() => {

  const KEY = 'izumi_food_preferences_v1';

  let state = null;
  let requirements = new Map();
  let ownFamilyDeps = new Map();

  function permitted(id, settings) {
    const allowsOne = key => settings.mode === 'allow' ? settings.allowed.includes(key) : !settings.excluded.includes(key);
    return allowsOne(id) && (requirements.get(id) || []).every(allowsOne);
  }

  function allows(id) {

    if (!state) return false;

    return permitted(id, state);
  }

  function init(data, onSaved) {

    ownFamilyDeps = new Map(data.menus.filter(m=>m.familyId&&m.familyId!==m.id&&m.requiresAllowed?.includes(m.familyId)).map(m=>[m.id,m.familyId]));
    requirements = new Map(data.menus.filter(m => Array.isArray(m.requiresAllowed)).map(m => [m.id, m.requiresAllowed.filter(id=>id!==ownFamilyDeps.get(m.id))]));

    const other = document.getElementById('other');

    if (!other) {
      throw new Error('Preferences panel missing');
    }

    let loadWarning = '';

    state = {
      mode: 'exclude',
      excluded: [],
      allowed: []
    };

    try {

      const raw = localStorage.getItem(KEY);

      if (raw !== null) {

        const saved = JSON.parse(raw);

        if (
          !saved ||
          !['exclude', 'allow'].includes(saved.mode) ||
          !Array.isArray(saved.excluded) ||
          !Array.isArray(saved.allowed) ||
          !saved.excluded.every(id => typeof id === 'string') ||
          !saved.allowed.every(id => typeof id === 'string')
        ) {
          throw new Error('Invalid preferences');
        }

        // v1 used the normal-size ID as an implicit gate for its own variants.
        // Preserve the effective legacy choices before separating size controls.
        state = {mode:saved.mode,excluded:[...saved.excluded],allowed:[...saved.allowed]};
        if(saved.sizeSelection!==2){
          const excluded=new Set(state.excluded),allowed=new Set(state.allowed);
          for(const [id,base] of ownFamilyDeps){
            if(excluded.has(base))excluded.add(id);
            if(!allowed.has(base))allowed.delete(id);
          }
          state.excluded=[...excluded];state.allowed=[...allowed];
        }
      }

    } catch (error) {

      state = {
        mode: 'allow',
        excluded: [],
        allowed: []
      };

      loadWarning =
        '設定を読み込めませんでした。安全のため抽選を停止しています。設定を確認して保存してください。';
    }

    let draft = {
      mode: state.mode,
      excluded: [...state.excluded],
      allowed: [...state.allowed]
    };

    const panel = document.createElement('div');

    panel.className = 'panel';

    panel.innerHTML = `
      <h3>食事制限・抽選設定</h3>

      <p class="muted">
        苦手な商品や、食べられない商品を
        通常のメニュー抽選から除外できます。商品ごとに全サイズを一括指定でき、個別指定もできます。セットや派生商品は、別商品の構成条件によって抽選対象外になる場合があります。
      </p>

      <label for="food-mode">
        設定方式
      </label>

      <select id="food-mode">
        <option value="exclude">
          苦手な商品を除外する
        </option>
        <option value="allow">
          指定した商品だけを抽選する
        </option>
      </select>

      <p id="food-mode-guide" class="muted"></p>

      <label for="food-search">
        商品検索
      </label>

      <input
        id="food-search"
        type="search"
        placeholder="牛丼、サラダなど"
      >

      <p id="food-count"></p>

      <div
        id="food-list"
        style="
          max-height:440px;
          overflow-y:auto;
          border:1px solid #e3dcd5;
          border-radius:9px;
          padding:8px;
        "
      ></div>

      <button
        id="food-clear"
        type="button"
        class="quiet"
      >
        チェックをすべて解除
      </button>

      <button
        id="food-save"
        type="button"
        class="primary"
      >
        食事制限設定を保存
      </button>

      <p id="food-status" role="status"></p>

      <p class="muted">
        この設定は抽選対象を制限するものであり、
        アレルギーに対する食品の安全性を
        保証するものではありません。
        注文前に公式情報や店舗でご確認ください。
      </p>
    `;

    const profile =
      document.getElementById('username-save')
        ?.closest('.panel');

    if (profile) {
      profile.after(panel);
    } else {
      other.querySelector('h2').after(panel);
    }

    const modeInput =
      document.getElementById('food-mode');

    const search =
      document.getElementById('food-search');

    const list =
      document.getElementById('food-list');

    const count =
      document.getElementById('food-count');

    const guide =
      document.getElementById('food-mode-guide');

    const message =
      document.getElementById('food-status');

    modeInput.value = draft.mode;

    function selectedIds() {

      return draft.mode === 'allow'
        ? draft.allowed
        : draft.excluded;
    }

    function draftAllows(id) {

      return permitted(id, draft);
    }

    function updateCount() {

      const active =
        data.menus.filter(m => m.active);

      const available =
        active.filter(m => draftAllows(m.id));

      count.textContent =
        '設定案の抽選対象：' +
        available.length +
        ' / ' +
        active.length +
        ' 種類';
    }

    const expanded=new Set();
    function render() {
      list.replaceChildren();
      guide.textContent=draft.mode==='allow'
        ? '抽選を許可する商品にチェック。構成条件も満たす必要があります。'
        : '抽選から除外する商品にチェック。全サイズを一括指定できます。';
      const keyword=search.value.trim();
      const summaries=[],individual=[];
      let shown=0;
      function el(tag,cls,text){
        const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
      }
      function details(key,label,summaryText){
        const d=el('details','catalog-group'),s=el('summary','catalog-summary');
        s.append(el('strong','',label),el('small','',summaryText||''));
        d.append(s);d.open=!!keyword||expanded.has(key);
        d.addEventListener('toggle',()=>{if(!keyword&&d.isConnected){if(d.open)expanded.add(key);else expanded.delete(key);}});
        return d;
      }
      function sync(){
        const selected=new Set(selectedIds());
        for(const {check,ids,counter} of summaries){
          const n=ids.filter(id=>selected.has(id)).length;
          check.checked=n===ids.length;check.indeterminate=n>0&&n<ids.length;
          counter.textContent=n+' / '+ids.length+' 選択';
        }
        for(const {check,menu,hint} of individual){
          check.checked=selected.has(menu.id);
          const blocked=!draftAllows(menu.id);
          hint.textContent=menu.active?(blocked?'抽選対象外':'抽選対象'):(menu.availabilityNote?'販売状況未確認':'販売終了');
        }
        updateCount();
      }
      function setMany(ids,checked){
        const chosen=new Set(selectedIds());
        for(const id of ids){if(checked)chosen.add(id);else chosen.delete(id);}
        if(draft.mode==='allow')draft.allowed=[...chosen];else draft.excluded=[...chosen];
        message.textContent='変更内容はまだ保存されていません。';
        sync();
      }
      for(const group of window.gameMenuPresentation.groups(data.menus)){
        const families=group.families.filter(f=>window.gameMenuPresentation.matches(f,group,keyword));
        if(!families.length)continue;
        const cat=details('c:'+group.id,group.label,group.items.length+' 種類');
        cat.classList.add('catalog-category');
        for(const family of families){
          shown+=family.items.length;
          const wrap=el('div','food-family'),bar=el('div','food-family-head'),label=el('label','food-check-label'),check=el('input','food-check');
          check.type='checkbox';
          check.setAttribute('aria-label',family.label+' 全サイズ');
          const ids=family.items.map(x=>x.menu.id),counter=el('small','food-selected');
          label.append(check,el('span','',family.label));
          check.addEventListener('change',()=>setMany(ids,check.checked));
          bar.append(label,counter);wrap.append(bar);
          summaries.push({check,ids,counter});
          const f=details('f:'+group.id+':'+family.id,family.items.length>1?'サイズ別の設定':'個別設定',family.items.length+' 種類');
          for(const {menu,label:name} of family.items){
            const line=el('label','food-variant'),input=el('input','food-check'),desc=el('span','food-variant-text'),hint=el('small','');
            input.type='checkbox';input.setAttribute('aria-label',name);
            desc.append(el('span','',name),hint);line.append(input,desc);f.append(line);
            individual.push({check:input,menu,hint});
            input.addEventListener('change',()=>setMany([menu.id],input.checked));
          }
          wrap.append(f);cat.append(wrap);
        }
        list.append(cat);
      }
      if(!shown)list.append(el('p','muted','該当する商品がありません。'));
      sync();
    }

    modeInput.addEventListener('change', () => {

      draft.mode = modeInput.value;

      message.textContent =
        '変更内容はまだ保存されていません。';

      render();
    });

    search.addEventListener('input', render);

    document
      .getElementById('food-clear')
      .addEventListener('click', () => {

        if (draft.mode === 'allow') {
          draft.allowed = [];
        } else {
          draft.excluded = [];
        }

        message.textContent =
          '変更内容はまだ保存されていません。';

        render();
      });

    document
      .getElementById('food-save')
      .addEventListener('click', () => {

        const next = {
          mode: draft.mode,
          excluded: [...draft.excluded],
          allowed: [...draft.allowed],
          sizeSelection: 2
        };

        try {

          localStorage.setItem(
            KEY,
            JSON.stringify(next)
          );

        } catch (error) {

          message.textContent =
            '保存に失敗しました。抽選設定は変更されていません。';

          return;
        }

        state = next;

        const available = data.menus.filter(
          m => m.active && allows(m.id)
        );

        message.textContent = available.length
          ? '食事制限設定を保存しました。'
          : '保存しました。現在、抽選できる商品はありません。';

        if (typeof onSaved === 'function') {
          onSaved();
        }

        updateCount();
      });

    render();

    message.textContent =
      loadWarning || '現在の保存済み設定を表示しています。';
  }

  return {
    init,
    allows
  };

})();
