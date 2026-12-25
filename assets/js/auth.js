(() => {
  'use strict';

  const api = 'https://solsidan-api.egeriismalte.workers.dev/auth/';
  const key = 'ssrp.session.v1';
  const pending = 'ssrp.login.v1';

  const valid = value =>
    typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

  let code = new URLSearchParams(location.hash.slice(1)).get('auth_code');

  if (code !== null) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('.primary-nav');
    const box = document.createElement('div');

    box.className = 'ss-auth';
    box.innerHTML = `
      <button class="ss-trigger" type="button" disabled
        style="visibility:hidden" aria-busy="true">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.3 4.4A19 19 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19 19 0 0 0-4.9 1.4C.6 9 0 13.4.3 17.6a19 19 0 0 0 6 3l1.2-2a11 11 0 0 1-2-1l.5-.4a14 14 0 0 0 12 0l.5.4a11 11 0 0 1-2 1l1.2 2a19 19 0 0 0 6-3c.4-5.2-1-9.5-3.4-13.2ZM8 15.5a2.1 2.4 0 1 1 0-4.8 2.1 2.4 0 1 1 0 4.8Zm8 0a2.1 2.4 0 1 1 0-4.8 2.1 2.4 0 1 1 0 4.8Z"/>
        </svg>
        <span>Kontrollerar konto</span>
      </button>

      <div id="ss-profile" hidden>
        <strong></strong>
        <small></small>
        <p></p>
        <button type="button">Logga ut</button>
      </div>
    `;

    nav.append(box);

    const status = document.createElement('div');
    status.className = 'ss-notice';
    status.setAttribute('role', 'status');
    document.body.append(status);

    const button = box.querySelector('.ss-trigger');
    const label = button.querySelector('span');
    const panel = box.querySelector('#ss-profile');
    const logout = panel.querySelector('button');
    const forum = document.querySelector('.profile-preview .profile-row');

    const initial = document.createElement('b');

    initial.setAttribute('aria-hidden', 'true');
    initial.style.cssText = `
      display:none;
      width:28px;
      height:28px;
      place-items:center;
      border-radius:50%;
      background:#344963;
    `;

    button.prepend(initial);

    if (forum) {
      forum.querySelector('strong').textContent = 'Kontrollerar konto…';
    }

    let session;
    let timer;
    let noticeTimer;
    let revision = 0;

    function notice(message) {
      status.textContent = message;
      clearTimeout(noticeTimer);

      noticeTimer = setTimeout(() => {
        status.textContent = '';
      }, 9000);
    }

    function expand(open) {
      panel.hidden = !open;

      if (session) {
        button.setAttribute('aria-expanded', String(open));
      }
    }

    function render(user, token, expiry) {
      clearTimeout(timer);

      session = token;
      expand(false);

      button.disabled = false;
      logout.disabled = false;

      box.classList.toggle('signed', !!user);
      button.querySelector('img')?.remove();

      // Visa knappen först när sessionen har kontrollerats.
      button.style.visibility = '';
      button.removeAttribute('aria-busy');

      button.querySelector('svg').style.display = user ? 'none' : '';
      initial.style.display = user ? 'grid' : 'none';

      const name = user?.nickname || user?.display_name || user?.username;

      initial.textContent = Array.from(name || 'S')[0];
      label.textContent = name || 'Logga in med Discord';

      if (forum) {
        forum.querySelector('strong').textContent =
          name || 'Logga in via menyn';

        forum.querySelector('.avatar').textContent =
          name ? Array.from(name)[0] : 'S';
      }

      if (!user) {
        button.removeAttribute('aria-expanded');
        button.removeAttribute('aria-controls');
        return;
      }

      button.setAttribute('aria-controls', 'ss-profile');

      panel.querySelector('strong').textContent = name;
      panel.querySelector('small').textContent = '@' + user.username;

      panel.querySelector('p').textContent = user.member
        ? 'Medlem i Solsidans Discord'
        : 'Inte medlem i Solsidans Discord';

      // Visa initialen tills Discord-profilbilden har laddats.
      if (
        /^\d+$/.test(user.id) &&
        /^(a_)?[0-9a-f]{32}$/.test(user.avatar)
      ) {
        const img = new Image();

        img.alt = '';
        img.referrerPolicy = 'no-referrer';

        img.onload = () => {
          if (session !== token || button.querySelector('img')) return;

          initial.style.display = 'none';
          button.prepend(img);
        };

        img.src =
          'https://cdn.discordapp.com/avatars/' +
          user.id + '/' + user.avatar + '.png?size=64';
      }

      timer = setTimeout(() => {
        sessionStorage.removeItem(key);
        render();
        notice('Sessionen har gått ut. Logga in igen.');
      }, Math.max(0, expiry - Date.now()));
    }

    async function call(path, token, body) {
      const headers = {};

      if (token) {
        headers.Authorization = 'Bearer ' + token;
      }

      if (body) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch(api + path, {
        method: path === 'me' ? 'GET' : 'POST',
        headers,
        body: JSON.stringify(body),
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        throw Object.assign(new Error(), {
          status: response.status
        });
      }

      return response.json();
    }

    async function init() {
      const id = ++revision;

      try {
        const incoming = code;
        code = null;

        const started = Number(sessionStorage.getItem(pending));
        sessionStorage.removeItem(pending);

        const token = sessionStorage.getItem(key);

        if (incoming !== null && !token) {
          if (
            !valid(incoming) ||
            !started ||
            Date.now() - started > 600000
          ) {
            notice('Starta inloggningen från menyn i samma flik.');
            return render();
          }

          const data = await call('exchange', null, {
            code: incoming
          });

          if (revision !== id) return;

          if (!data.success || !valid(data.token) || !data.user) {
            throw new Error();
          }

          sessionStorage.setItem(key, data.token);

          return render(
            data.user,
            data.token,
            Date.now() + data.expires_in * 1000
          );
        }

        if (!valid(token)) {
          sessionStorage.removeItem(key);
          return render();
        }

        const data = await call('me', token);

        if (id !== revision) return;

        if (!data.authenticated || !data.user) {
          throw new Error();
        }

        render(data.user, token, data.expires_at * 1000);

      } catch (error) {
        if (revision !== id) return;

        if (error.status === 401) {
          sessionStorage.removeItem(key);
        }

        render();

        notice(
          error.status === 401
            ? 'Inloggningen har gått ut. Försök igen.'
            : 'Kunde inte verifiera inloggningen. Kontrollera anslutningen och ladda om sidan.'
        );
      }
    }

    button.onclick = () => {
      if (session) {
        return expand(panel.hidden);
      }

      try {
        sessionStorage.removeItem(key);
        sessionStorage.setItem(pending, String(Date.now()));

        location.assign(api + 'discord');

      } catch {
        notice('Aktivera webbplatslagring för att logga in.');
      }
    };

    logout.onclick = async () => {
      ++revision;

      button.disabled = true;
      logout.disabled = true;

      try {
        const data = await call('logout', session);

        if (!data.success) {
          throw new Error();
        }

        sessionStorage.removeItem(key);

        render();
        button.focus();

        notice('Du är utloggad.');

      } catch {
        button.disabled = false;
        logout.disabled = false;

        notice('Utloggningen kunde inte bekräftas. Försök igen.');
      }
    };

    document.addEventListener('click', e => {
      if (!box.contains(e.target)) {
        expand(false);
      }
    });

    box.addEventListener('focusout', e => {
      if (!box.contains(e.relatedTarget)) {
        expand(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) {
        e.stopImmediatePropagation();
        expand(false);
        button.focus();
      }
    }, true);

    window.addEventListener('pageshow', e => {
      if (e.persisted) init();
    });

    init();
  });
})();