/**
 * NutriCalix Google sign-in (Firebase Authentication).
 *
 * Loaded by every page, after js/firebase-config.js. Adds a
 * "Sign in with Google" button to the header, next to the theme toggle.
 * After sign-in the header shows the user's avatar and first name with a
 * small menu containing a Sign out option. Firebase keeps the session in
 * the browser, so the signed-in state survives page changes and reloads.
 *
 * On sign-in the user's basic profile (name, email, photo, last login)
 * is saved to the Firestore "users" collection. That write is
 * best-effort only: if Firestore is not set up or is blocked, sign-in
 * still works exactly the same.
 *
 * Until js/firebase-config.js holds real values from the Firebase
 * console, the button shows a clear "setup needed" state and no Firebase
 * code is downloaded at all, so nothing can break or error.
 */
(function () {
  'use strict';

  var SDK_VERSION = '10.14.1';
  var SDK_BASE = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/';
  var SDK_FILES = [
    'firebase-app-compat.js',
    'firebase-auth-compat.js',
    'firebase-firestore-compat.js'
  ];

  var GOOGLE_G =
    '<svg class="auth-google-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>' +
    '<path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>' +
    '<path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>' +
    '<path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>' +
    '</svg>';

  function configIsReady(config) {
    if (!config || typeof config !== 'object') return false;
    var required = ['apiKey', 'authDomain', 'projectId', 'appId'];
    for (var i = 0; i < required.length; i++) {
      var value = config[required[i]];
      if (typeof value !== 'string' || !value) return false;
      if (value.indexOf('REPLACE_WITH') !== -1) return false;
    }
    return true;
  }

  function firstName(user) {
    var name = (user && user.displayName) || '';
    name = name.trim();
    if (name) return name.split(/\s+/)[0];
    var email = (user && user.email) || '';
    return email ? email.split('@')[0] : 'Account';
  }

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var container = document.querySelector('.nav-container');
    if (!container || container.querySelector('.auth-area')) return;

    var config = window.NUTRICALIX_FIREBASE_CONFIG;
    var ready = configIsReady(config);

    var area = document.createElement('div');
    area.className = 'auth-area';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'auth-btn';
    area.appendChild(button);

    var menu = document.createElement('div');
    menu.className = 'auth-menu';
    menu.hidden = true;
    area.appendChild(menu);

    // Header corner: after the theme toggle, before "Launch Scanner".
    var cta = container.querySelector('.nav-cta');
    if (cta) {
      container.insertBefore(area, cta);
    } else {
      container.appendChild(area);
    }

    var auth = null;
    var currentUser = null;
    var busy = false;

    function closeMenu() {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    }

    function openMenu(html) {
      menu.innerHTML = html;
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
    }

    function showNotice(message) {
      openMenu('<p class="auth-menu-note">' + escapeHtml(message) + '</p>');
    }

    function renderSignedOut() {
      currentUser = null;
      button.className = 'auth-btn';
      button.disabled = false;
      button.removeAttribute('aria-haspopup');
      button.setAttribute('aria-expanded', 'false');
      button.title = ready
        ? 'Sign in with Google'
        : 'Google sign-in setup is not finished yet';
      button.innerHTML =
        GOOGLE_G +
        '<span class="auth-btn-label">Sign in with Google</span>' +
        '<span class="auth-btn-label-short">Sign in</span>';
    }

    function renderBusy(label) {
      button.disabled = true;
      button.innerHTML =
        GOOGLE_G + '<span class="auth-btn-label">' + escapeHtml(label) + '</span>';
    }

    function renderSignedIn(user) {
      currentUser = user;
      button.className = 'auth-btn auth-btn-user';
      button.disabled = false;
      button.setAttribute('aria-haspopup', 'true');
      button.setAttribute('aria-expanded', 'false');
      button.title = 'Signed in as ' + (user.email || firstName(user));

      var avatar = user.photoURL
        ? '<img class="auth-avatar" src="' + escapeHtml(user.photoURL) +
          '" alt="" referrerpolicy="no-referrer">'
        : '<span class="auth-avatar auth-avatar-fallback" aria-hidden="true">' +
          escapeHtml(firstName(user).charAt(0).toUpperCase()) + '</span>';

      button.innerHTML =
        avatar +
        '<span class="auth-user-name">' + escapeHtml(firstName(user)) + '</span>' +
        '<span class="nav-caret" aria-hidden="true"></span>';
    }

    function saveProfile(user) {
      // Best-effort only: a Firestore problem must never break sign-in.
      try {
        if (!window.firebase || !window.firebase.firestore) return;
        var db = window.firebase.firestore();
        db.collection('users').doc(user.uid).set({
          uid: user.uid,
          displayName: user.displayName || null,
          email: user.email || null,
          photoURL: user.photoURL || null,
          lastLogin: window.firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true }).catch(function () { /* ignore */ });
      } catch (e) { /* ignore */ }
    }

    function signIn() {
      if (!auth || busy) return;
      busy = true;
      closeMenu();
      renderBusy('Signing in...');
      var provider = new window.firebase.auth.GoogleAuthProvider();
      auth.signInWithPopup(provider)
        .then(function (result) {
          busy = false;
          if (result && result.user) saveProfile(result.user);
          // onAuthStateChanged renders the signed-in header.
        })
        .catch(function (error) {
          busy = false;
          renderSignedOut();
          var code = error && error.code;
          if (code === 'auth/popup-closed-by-user' ||
              code === 'auth/cancelled-popup-request') {
            return; // The visitor simply changed their mind.
          }
          showNotice('Sign-in could not be completed. Please try again.');
        });
    }

    function signOut() {
      if (!auth || busy) return;
      busy = true;
      closeMenu();
      auth.signOut()
        .then(function () {
          busy = false;
          closeMenu();
          renderSignedOut();
        })
        .catch(function () {
          busy = false;
          if (currentUser) renderSignedIn(currentUser);
          showNotice('Sign-out could not be completed. Please try again.');
        });
    }

    button.addEventListener('click', function (event) {
      event.stopPropagation();
      if (!ready) {
        if (menu.hidden) {
          showNotice('Google sign-in setup is not finished yet.');
        } else {
          closeMenu();
        }
        return;
      }
      if (currentUser) {
        if (menu.hidden) {
          openMenu(
            '<p class="auth-menu-name">' +
              escapeHtml(currentUser.displayName || firstName(currentUser)) + '</p>' +
            (currentUser.email
              ? '<p class="auth-menu-email">' + escapeHtml(currentUser.email) + '</p>'
              : '') +
            '<button type="button" class="auth-signout-btn">Sign out</button>'
          );
          var signOutBtn = menu.querySelector('.auth-signout-btn');
          if (signOutBtn) signOutBtn.addEventListener('click', signOut);
        } else {
          closeMenu();
        }
        return;
      }
      signIn();
    });

    document.addEventListener('click', function (event) {
      if (!area.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    renderSignedOut();

    if (!ready) {
      // Placeholder config: show the setup-needed state, download nothing.
      button.classList.add('auth-btn-setup');
      window.NutriCalixAuth = { user: null, configured: false };
      return;
    }

    // Real config present: load the Firebase SDK, then start auth.
    renderBusy('Loading...');
    var chain = Promise.resolve();
    SDK_FILES.forEach(function (file) {
      chain = chain.then(function () {
        return new Promise(function (resolve, reject) {
          var script = document.createElement('script');
          script.src = SDK_BASE + file;
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      });
    });

    chain.then(function () {
      if (!window.firebase) throw new Error('Firebase SDK unavailable');
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(config);
      }
      auth = window.firebase.auth();
      // Keep the session across reloads and page changes.
      return auth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL)
        .catch(function () { /* default persistence still applies */ });
    }).then(function () {
      window.NutriCalixAuth = { user: null, configured: true };
      auth.onAuthStateChanged(function (user) {
        window.NutriCalixAuth.user = user || null;
        if (user) {
          renderSignedIn(user);
        } else if (!busy) {
          renderSignedOut();
        }
      });
    }).catch(function () {
      // SDK blocked or offline: leave a calm, working header behind.
      renderSignedOut();
      button.classList.add('auth-btn-setup');
      button.title = 'Google sign-in is unavailable right now';
      window.NutriCalixAuth = { user: null, configured: false };
    });
  });
})();
