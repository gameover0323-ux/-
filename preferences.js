'use strict';

window.menuPreferences = (() => {

  const KEY = 'izumi_food_preferences_v1';

  let state = null;
  let requirements = new Map();

  function permitted(id, settings) {
    const allowsOne = key => settings.mode === 'allow' ? settings.allowed.includes(key) : !settings.excluded.includes(key);
    return allowsOne(id) && (requirements.get(id) || []).every(allowsOne);
  }

  function allows(id) {

    if (!state) return false;

    return permitted(id, state);
  }

  function init(data, onSaved) {

    requirements = new Map(data.menus.filter(m => Array.isArray(m.requiresAllowed)).map(m => [m.id, m.requiresAllowed]));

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

        state = saved;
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
        通常のメニュー抽選から除外できます。セット商品は構成する登録商品も許可されている必要があります。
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
          max-height:360px;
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

    function render() {

      list.replaceChildren();

      guide.textContent =
        draft.mode === 'allow'
          ? '食べられると判断した商品にチェックしてください。'
          : '抽選から除外したい商品にチェックしてください。';

      const keyword =
        search.value.trim().toLowerCase();

      let shown = 0;

      data.categories.forEach(category => {

        const menus = data.menus.filter(m =>
          m.category === category.id &&
          (
            !keyword ||
            m.name.toLowerCase().includes(keyword) ||
            category.name.toLowerCase().includes(keyword)
          )
        );

        if (!menus.length) return;

        const title =
          document.createElement('h3');

        title.textContent = category.name;
        title.style.marginTop = '12px';

        list.append(title);

        menus.forEach(menu => {

          shown++;

          const label =
            document.createElement('label');

          label.style.display = 'flex';
          label.style.alignItems = 'center';
          label.style.gap = '10px';
          label.style.minHeight = '44px';

          const check =
            document.createElement('input');

          check.type = 'checkbox';
          check.style.width = '22px';
          check.style.height = '22px';
          check.style.minHeight = '22px';
          check.style.flexShrink = '0';

          check.checked =
            selectedIds().includes(menu.id);

          const name =
            document.createElement('span');

          name.textContent =
            menu.name +
            (menu.active ? '' : (menu.availabilityNote?'（販売状況未確認）':'（販売終了）'));

          check.addEventListener('change', () => {

            const ids = selectedIds();

            if (check.checked) {

              if (!ids.includes(menu.id)) {
                ids.push(menu.id);
              }

            } else {

              const index = ids.indexOf(menu.id);

              if (index !== -1) {
                ids.splice(index, 1);
              }
            }

            message.textContent =
              '変更内容はまだ保存されていません。';

            updateCount();
          });

          label.append(check, name);
          list.append(label);
        });
      });

      if (!shown) {

        const empty = document.createElement('p');

        empty.textContent =
          '該当する商品がありません。';

        list.append(empty);
      }

      updateCount();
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
          allowed: [...draft.allowed]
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
