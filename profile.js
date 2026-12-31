'use strict';

(() => {
  const KEY = 'izumi_yoshinoya_username_v1';

  const other = document.getElementById('other');
  const review = document.getElementById('review');

  if (!other || !review) return;

  const panel = document.createElement('div');

  panel.className = 'panel';

  panel.innerHTML = `
    <h3>プロフィール</h3>

    <label for="username-input">
      ユーザーネーム
    </label>

    <input
      id="username-input"
      type="text"
      maxlength="20"
      placeholder="ペンネームを入力"
      autocomplete="nickname"
    >

    <p class="muted">
      20文字以内。後から変更できます。
    </p>

    <button
      id="username-save"
      class="primary"
      type="button"
    >
      ユーザーネームを保存
    </button>

    <p id="username-status" role="status"></p>

    <p class="muted">
      この名前はこのブラウザ内にのみ保存されます。
    </p><p><a href="./player-profile.html?v=ny27">公開プロフィール・パートナーもち・称号を設定</a></p><p><a href="./titles.html?v=ny27">称号図鑑・組み合わせ試着</a></p>
  `;

  other.querySelector('h2').after(panel);

  const input =
    document.getElementById('username-input');

  const button =
    document.getElementById('username-save');

  const status =
    document.getElementById('username-status');

  const author = document.createElement('p');

  author.className = 'muted';

  review.before(author);

  let username = '';

  function render() {
    author.textContent =
      'ユーザーネーム：' +
      (username || '未設定（その他から設定できます）');
  }

  try {

    username = localStorage.getItem(KEY) || '';

    input.value = username;

    status.textContent = username
      ? '設定済み：' + username
      : 'まだ設定されていません。';

  } catch (error) {

    status.textContent =
      '設定を読み込めませんでした。';

    button.disabled = true;
  }

  render();

  button.addEventListener('click', () => {

    const name = input.value.trim();

    if (
      !name ||
      name.length > 20 ||
      /[\r\n\t]/.test(name)
    ) {

      status.textContent =
        '1〜20文字の名前を入力してください。';

      return;
    }

    try {

      localStorage.setItem(KEY, name);

      username = name;

      input.value = username;

      status.textContent =
        '保存しました：' + username;

      render();

    } catch (error) {

      status.textContent =
        '保存できませんでした。';
    }

  });

})();
