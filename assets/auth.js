(function () {
  'use strict';

  const API_BASE = 'https://gt88-backend.onrender.com';

  async function request(endpoint, payload) {
    let response;

    try {
      response = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (_) {
      throw new Error('Unable to connect. Please check your internet and try again.');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'Request failed. Please try again.');
    }

    if (!data.token) {
      throw new Error('The server returned an invalid response.');
    }

    sessionStorage.setItem('gt88_token', data.token);
    return data;
  }

  function login(username, password) {
    return request('/api/auth/login', {
      username: username.trim(),
      password
    });
  }

  function register(username, password, confirmPassword, mobileNumber) {
    return request('/api/auth/register', {
      username: username.trim(),
      password,
      confirmPassword,
      mobileNumber: mobileNumber.replace(/[\s-]/g, '')
    });
  }

  async function me() {
    const token = sessionStorage.getItem('gt88_token');
    if (!token) return null;

    const response = await fetch(API_BASE + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + token }
    });

    if (!response.ok) {
      sessionStorage.removeItem('gt88_token');
      return null;
    }

    return response.json();
  }

  function logout() {
    const token = sessionStorage.getItem('gt88_token');
    sessionStorage.removeItem('gt88_token');

    if (!token) return Promise.resolve();

    return fetch(API_BASE + '/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token }
    });
  }


  async function cardRequest(endpoint, method, payload) {
    const token = sessionStorage.getItem('gt88_token');
    if (!token) throw new Error('আগে লগইন করুন।');

    let response;
    try {
      response = await fetch(API_BASE + endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        ...(payload ? { body: JSON.stringify(payload) } : {})
      });
    } catch (_) {
      throw new Error('সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।');
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'অনুরোধ সফল হয়নি।');
    return data;
  }

  function getCards() {
    return cardRequest('/api/cards', 'GET');
  }

  function addCard(provider, mobileNumber, transactionPassword) {
    return cardRequest('/api/cards', 'POST', {
      provider,
      mobileNumber,
      transactionPassword
    });
  }

  window.GT88Auth = { login, register, me, logout, getCards, addCard };
})();
