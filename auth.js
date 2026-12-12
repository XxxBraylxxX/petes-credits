'use strict';

// Shared account helpers (demo only: accounts live in this browser's localStorage).
const Auth = {
  readAccounts: function () {
    try {
      const a = JSON.parse(localStorage.getItem('pete_accounts') || '{}');
      return a && typeof a === 'object' && !Array.isArray(a) ? a : {};
    } catch (e) {
      return {};
    }
  },

  saveAccounts: function (accounts) {
    try { localStorage.setItem('pete_accounts', JSON.stringify(accounts)); } catch (e) {}
  },

  // SHA-256 of "email:password" so the password is not stored as plain text.
  // (crypto.subtle only exists on https or localhost; otherwise we fall back.)
  hash: async function (email, pass) {
    const text = email + ':' + pass;
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }
    return 'plain:' + text;
  }
};