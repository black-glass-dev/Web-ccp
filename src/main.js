import './style.css';
import { inject } from '@vercel/analytics';
import './community.js';

inject();

const translations = {
  bn: {
    title: 'Cinema Cut Pro — আপনার গল্প। আপনার কাট।',
    ratingSelected: (value) => `${value} / 5 — ${['', 'আরও ভালো হতে পারে', 'ভালো', 'চমৎকার', 'দারুণ', 'অসাধারণ'][value]}`,
    ratingPrompt: 'রেটিং বেছে নিন',
    selectRating: 'ফিডব্যাক পাঠানোর আগে একটি রেটিং বেছে নিন।',
    sending: 'পাঠানো হচ্ছে…',
    success: 'আপনার ফিডব্যাক Cinema Cut Pro টিমের কাছে পৌঁছে গেছে। সময় দেওয়ার জন্য ধন্যবাদ।',
    unavailable: 'এই মুহূর্তে ফিডব্যাক পাঠানো যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
    configError: 'ফিডব্যাক সেবা এখনো প্রস্তুত নয়। পরে আবার চেষ্টা করুন।',
    spamError: 'বার্তাটি পাঠানো যায়নি। ফর্মটি আবার চেষ্টা করুন।',
    minError: 'অনুগ্রহ করে কমপক্ষে ৮ অক্ষরের একটি বার্তা লিখুন।',
    openMenu: 'মেনু খুলুন',
    closeMenu: 'মেনু বন্ধ করুন',
  },
  en: {
    title: 'Cinema Cut Pro — Your story. Your cut.',
    ratingSelected: (value) => `${value} / 5 — ${['', 'Could be better', 'Good', 'Great', 'Really good', 'Excellent'][value]}`,
    ratingPrompt: 'Choose a rating',
    selectRating: 'Please choose a rating before sending your feedback.',
    sending: 'Sending…',
    success: 'Your feedback made it to the Cinema Cut Pro team. Thank you for taking the time.',
    unavailable: 'Feedback could not be sent right now. Please try again in a moment.',
    configError: 'The feedback service is not ready yet. Please try again later.',
    spamError: 'Your message could not be sent. Please try the form again.',
    minError: 'Please write a message that is at least 8 characters long.',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
};

let currentLanguage = 'bn';
const root = document.documentElement;
const form = document.querySelector('#feedback-form');
const status = document.querySelector('#form-status');
const ratingInput = document.querySelector('#rating');
const ratingHint = document.querySelector('.rating-hint');
const ratingButtons = [...document.querySelectorAll('.rating-star')];
const messageInput = document.querySelector('#message');
const charCount = document.querySelector('#char-count');
const menuButton = document.querySelector('.mobile-menu-toggle');
const header = document.querySelector('.site-header');
let toastTimer;

function setLanguage(language) {
  currentLanguage = translations[language] ? language : 'bn';
  const isEnglish = currentLanguage === 'en';
  root.lang = currentLanguage;
  document.body.classList.toggle('lang-en', isEnglish);
  document.title = translations[currentLanguage].title;
  document.querySelectorAll('[data-bn][data-en]').forEach((element) => {
    element.innerHTML = element.dataset[currentLanguage];
  });
  document.querySelectorAll('[data-placeholder-bn][data-placeholder-en]').forEach((element) => {
    element.placeholder = element.dataset[`placeholder${isEnglish ? 'En' : 'Bn'}`];
  });
  document.querySelectorAll('.language-btn').forEach((button) => {
    const active = button.dataset.lang === currentLanguage;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (ratingInput.value) ratingHint.textContent = translations[currentLanguage].ratingSelected(Number(ratingInput.value));
  else ratingHint.textContent = translations[currentLanguage].ratingPrompt;
  menuButton.setAttribute('aria-label', header.classList.contains('mobile-menu-open') ? translations[currentLanguage].closeMenu : translations[currentLanguage].openMenu);
  document.dispatchEvent(new Event('ccp-language-change'));
}

document.querySelectorAll('.language-btn').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});

menuButton.addEventListener('click', () => {
  const open = header.classList.toggle('mobile-menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? translations[currentLanguage].closeMenu : translations[currentLanguage].openMenu);
});

document.querySelectorAll('.desktop-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    header.classList.remove('mobile-menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', translations[currentLanguage].openMenu);
  });
});

ratingButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const value = Number(button.dataset.rating);
    ratingInput.value = String(value);
    ratingButtons.forEach((star) => {
      const selected = Number(star.dataset.rating) <= value;
      star.classList.toggle('selected', selected);
      star.setAttribute('aria-pressed', String(Number(star.dataset.rating) === value));
    });
    ratingHint.textContent = translations[currentLanguage].ratingSelected(value);
    status.textContent = '';
    status.className = 'form-status';
  });
});

messageInput.addEventListener('input', () => {
  charCount.textContent = `${messageInput.value.length} / 1200`;
});

function setStatus(message, kind) {
  status.textContent = message;
  status.className = `form-status ${kind}`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const words = translations[currentLanguage];
  const formData = new FormData(form);
  if (formData.get('website')) {
    setStatus(words.spamError, 'error');
    return;
  }
  if (!ratingInput.value) {
    setStatus(words.selectRating, 'error');
    document.querySelector('.rating-row').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const message = String(formData.get('message') || '').trim();
  if (message.length < 8) {
    setStatus(words.minError, 'error');
    return;
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    setStatus(words.configError, 'error');
    return;
  }

  const submit = form.querySelector('.submit-button');
  submit.disabled = true;
  submit.querySelector('span:first-child').textContent = words.sending;
  setStatus('', '');
  const payload = {
    name: String(formData.get('name') || '').trim() || null,
    category: String(formData.get('category')),
    rating: Number(ratingInput.value),
    message,
  };

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/feedback`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Feedback submission failed:', response.status, detail);
      throw new Error('Feedback submission failed');
    }
    setStatus(words.success, 'success');
    form.reset();
    ratingInput.value = '';
    ratingButtons.forEach((star) => {
      star.classList.remove('selected');
      star.setAttribute('aria-pressed', 'false');
    });
    ratingHint.textContent = translations[currentLanguage].ratingPrompt;
    charCount.textContent = '0 / 1200';
    showToast(words.success);
  } catch (error) {
    setStatus(words.unavailable, 'error');
  } finally {
    submit.disabled = false;
    submit.querySelector('span:first-child').textContent = currentLanguage === 'en' ? 'Send feedback' : 'ফিডব্যাক পাঠান';
  }
});

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 4800);
}

const configuredApkUrl = import.meta.env.VITE_ANDROID_APK_URL;
const unavailableDownloadButton = document.querySelector('#download-button');
if (configuredApkUrl && unavailableDownloadButton) {
  try {
    const url = new URL(configuredApkUrl);
    if (url.protocol === 'https:') {
      const link = document.createElement('a');
      link.className = 'button button-download';
      link.href = url.toString();
      link.setAttribute('download', '');
      link.rel = 'noopener noreferrer';
      const label = document.createElement('span');
      label.dataset.bn = 'এখনই APK ডাউনলোড করুন';
      label.dataset.en = 'Download the APK now';
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '↓';
      link.append(label, icon);
      unavailableDownloadButton.replaceWith(link);
    }
  } catch (error) {
    console.warn('Ignoring invalid VITE_ANDROID_APK_URL');
  }
}

const screenshotsTrack = document.querySelector('#screenshots-track');
document.querySelector('#screens-prev').addEventListener('click', () => {
  screenshotsTrack.scrollBy({ left: -screenshotsTrack.clientWidth * 0.78, behavior: 'smooth' });
});
document.querySelector('#screens-next').addEventListener('click', () => {
  screenshotsTrack.scrollBy({ left: screenshotsTrack.clientWidth * 0.78, behavior: 'smooth' });
});

document.querySelector('#year').textContent = String(new Date().getFullYear());
setLanguage('bn');
