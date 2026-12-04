const dictionary = {
  bn: {
    emptyTitle: 'এখনো প্রথম রিভিউটি আসেনি', emptyBody: 'শুরুটা আপনিই করুন—আপনার মতামত এখানে সবার সঙ্গে শেয়ার হবে।',
    loading: 'রিভিউ আনা হচ্ছে…', loadError: 'এখন রিভিউগুলো আনা যাচ্ছে না। একটু পরে আবার দেখুন।',
    chooseRating: 'রিভিউ প্রকাশের আগে ১–৫ এর মধ্যে একটি রেটিং দিন।',
    fillFields: 'নাম ও মন্তব্য দুটোই পূরণ করুন।', short: 'কমপক্ষে ৩ অক্ষরের একটি মন্তব্য লিখুন।',
    posting: 'প্রকাশ করা হচ্ছে…', postSuccess: 'আপনার রিভিউ প্রকাশিত হয়েছে। মতামত দেওয়ার জন্য ধন্যবাদ।',
    postError: 'রিভিউ প্রকাশ করা যায়নি। একটু পরে আবার চেষ্টা করুন।', rateLimited: 'একই ব্রাউজার থেকে অল্প সময়ে অনেক পোস্ট হয়েছে—কিছুক্ষণ অপেক্ষা করুন।',
    reply: 'উত্তর দিন', replies: (n) => `${n}টি উত্তর`, sendReply: 'উত্তর পাঠান', replyName: 'আপনার নাম', replyPlaceholder: 'উত্তর লিখুন…',
    replySuccess: 'উত্তর প্রকাশিত হয়েছে।', replyError: 'উত্তর পাঠানো যায়নি।',
    report: 'রিপোর্ট', reportTitle: 'এই মন্তব্যটি রিপোর্ট করবেন?', reportBody: 'স্প্যাম বা অনুপযুক্ত কনটেন্ট মনে হলে আমাদের জানান।',
    reasonSpam: 'স্প্যাম বা বিজ্ঞাপন', reasonAbuse: 'অপমানজনক বা ক্ষতিকর', reasonOther: 'অন্য কারণ', cancel: 'বাতিল', sendReport: 'রিপোর্ট পাঠান',
    reportSuccess: 'রিপোর্টটি মডারেশনের জন্য পাঠানো হয়েছে।', reportError: 'রিপোর্ট পাঠানো যায়নি।', reported: 'রিপোর্ট করা হয়েছে',
    reactionError: 'রিঅ্যাকশন যোগ করা যায়নি। আবার চেষ্টা করুন।', alreadyReacted: 'এই রিঅ্যাকশনটি আপনি ইতিমধ্যে দিয়েছেন।',
    refresh: 'আবার দেখুন', noAccount: 'কোনো অ্যাকাউন্ট লাগবে না', ratingPrompt: 'রেটিং বেছে নিন', ratingHint: (n) => n ? `${n} / 5` : 'রেটিং বেছে নিন',
    time: 'bn-BD', reviewCount: (n) => `${n}টি রিভিউ`,
  },
  en: {
    emptyTitle: 'The first review is still unwritten', emptyBody: 'Be the first to share what you think. Your review will be visible to the community.',
    loading: 'Loading reviews…', loadError: 'Reviews are unavailable right now. Please try again in a moment.',
    chooseRating: 'Choose a rating from 1–5 before posting your review.', ratingPrompt: 'Choose a rating',
    fillFields: 'Please enter both your display name and comment.', short: 'Please write a comment of at least 3 characters.',
    posting: 'Posting…', postSuccess: 'Your review is live. Thanks for sharing your take.',
    postError: 'Your review could not be posted. Please try again.', rateLimited: 'Too many posts from this browser in a short time. Please wait a little.',
    reply: 'Reply', replies: (n) => `${n} ${n === 1 ? 'reply' : 'replies'}`, sendReply: 'Send reply', replyName: 'Your name', replyPlaceholder: 'Write a reply…',
    replySuccess: 'Your reply is live.', replyError: 'Your reply could not be posted.',
    report: 'Report', reportTitle: 'Report this comment?', reportBody: 'Let us know if this looks like spam or inappropriate content.',
    reasonSpam: 'Spam or promotion', reasonAbuse: 'Abusive or harmful', reasonOther: 'Other reason', cancel: 'Cancel', sendReport: 'Send report',
    reportSuccess: 'Your report has been sent for moderation.', reportError: 'Your report could not be sent.', reported: 'Reported',
    reactionError: 'Could not add your reaction. Please try again.', alreadyReacted: 'You already reacted with this emoji.',
    refresh: 'Refresh reviews', noAccount: 'No account needed', ratingHint: (n) => n ? `${n} / 5` : 'Choose a rating',
    time: 'en', reviewCount: (n) => `${n} ${n === 1 ? 'review' : 'reviews'}`, 
  },
};

const allowedEmojis = ['❤️', '👏', '🔥', '🎬'];
const apiBase = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const publicKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const reviewList = document.querySelector('#review-list');
const reviewCount = document.querySelector('#review-count');
const streamCount = document.querySelector('#stream-count');
const averageRating = document.querySelector('#rating-average');
const loading = document.querySelector('#review-loading');
const reviewForm = document.querySelector('#review-form');
const reviewStatus = document.querySelector('#review-status');
const reviewRatingInput = document.querySelector('#review-rating');
const reviewRatingHint = document.querySelector('#review-rating-hint');
const reviewStars = [...document.querySelectorAll('.review-star')];
const reviewBody = document.querySelector('#review-body');
const reviewCharCount = document.querySelector('#review-char-count');
let comments = [];
let reactions = [];
let loadingError = false;

function getVisitorKey() {
  const storageKey = 'ccp-community-id';
  let value = localStorage.getItem(storageKey);
  if (!value) {
    value = globalThis.crypto?.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
    localStorage.setItem(storageKey, value);
  }
  return value;
}

const visitorKey = getVisitorKey();
const language = () => dictionary[document.documentElement.lang] || dictionary.bn;
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

async function api(path, options = {}) {
  if (!apiBase || !publicKey) throw new Error('Community service is not configured');
  const response = await fetch(`${apiBase}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: publicKey,
      Authorization: `Bearer ${publicKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${response.status}: ${detail}`);
  }
  if (response.status === 204) return null;
  const raw = await response.text();
  return raw ? JSON.parse(raw) : null;
}

async function loadCommunity() {
  loadingError = false;
  loading.hidden = false;
  loading.textContent = language().loading;
  try {
    const params = new URLSearchParams({
      select: 'id,parent_id,display_name,body,rating,created_at',
      order: 'created_at.desc',
      limit: '200',
    });
    comments = await api(`app_comments?${params}`);
    if (comments.length) {
      const ids = comments.map((comment) => comment.id);
      const reactionParams = new URLSearchParams({
        select: 'comment_id,voter_key,emoji',
        comment_id: `in.(${ids.join(',')})`,
      });
      reactions = await api(`app_comment_reactions?${reactionParams}`);
    } else {
      reactions = [];
    }
    renderCommunity();
  } catch (error) {
    console.error('Community load failed:', error);
    loadingError = true;
    reviewCount.textContent = '—';
    streamCount.textContent = '—';
    averageRating.textContent = '—';
    reviewList.replaceChildren();
    const empty = make('div', 'review-empty');
    empty.append(make('span', '', '↻'));
    empty.append(make('strong', '', language().loadError));
    reviewList.append(empty);
  } finally {
    loading.hidden = true;
  }
}

function renderCommunity() {
  const t = language();
  const roots = comments.filter((comment) => !comment.parent_id);
  const mean = roots.length
    ? (roots.reduce((sum, comment) => sum + Number(comment.rating || 0), 0) / roots.length).toFixed(1)
    : '—';
  reviewCount.textContent = String(roots.length);
  streamCount.textContent = t.reviewCount(roots.length);
  averageRating.textContent = mean;
  reviewList.replaceChildren();

  if (!roots.length) {
    const empty = make('div', 'review-empty');
    empty.append(make('span', '', '✳'));
    empty.append(make('strong', '', t.emptyTitle));
    empty.append(make('p', '', t.emptyBody));
    reviewList.append(empty);
    return;
  }

  const replyGroups = new Map();
  for (const comment of comments) {
    if (comment.parent_id) {
      const group = replyGroups.get(comment.parent_id) || [];
      group.push(comment);
      replyGroups.set(comment.parent_id, group);
    }
  }

  for (const rootComment of roots) {
    const replies = (replyGroups.get(rootComment.id) || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const thread = make('article', 'review-thread');
    thread.append(makeReviewCard(rootComment, replies.length, true));
    const replyList = make('div', 'review-replies');
    replies.forEach((reply) => replyList.append(makeReviewCard(reply, 0, false)));
    thread.append(replyList);
    thread.append(makeReplyForm(rootComment.id));
    reviewList.append(thread);
  }
}

function makeReviewCard(comment, replyCount, isRoot) {
  const t = language();
  const card = make('div', 'review-card');
  const row = make('div', 'review-card-main');
  const avatar = make('span', 'review-avatar', comment.display_name.trim().slice(0, 2));
  avatar.setAttribute('aria-hidden', 'true');
  row.append(avatar);

  const bodyWrap = make('div', 'review-body');
  const meta = make('div', 'review-meta');
  meta.append(make('span', 'review-author', comment.display_name));
  const date = new Date(comment.created_at);
  meta.append(make('time', 'review-date', Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString(t.time, { day: 'numeric', month: 'short', year: 'numeric' })));
  if (isRoot) {
    const score = make('span', 'review-score', `${'★'.repeat(Number(comment.rating || 0))}${'☆'.repeat(5 - Number(comment.rating || 0))}`);
    score.setAttribute('aria-label', t.ratingHint(Number(comment.rating || 0)));
    meta.append(score);
  }
  bodyWrap.append(meta);
  bodyWrap.append(make('p', 'review-text', comment.body));

  const actions = make('div', 'review-actions');
  for (const emoji of allowedEmojis) {
    const matching = reactions.filter((reaction) => reaction.comment_id === comment.id && reaction.emoji === emoji);
    const ownReaction = matching.some((reaction) => reaction.voter_key === visitorKey);
    const button = make('button', `reaction-button${ownReaction ? ' reacted' : ''}`);
    button.type = 'button';
    button.setAttribute('aria-label', `${emoji}, ${matching.length}`);
    button.setAttribute('aria-pressed', String(ownReaction));
    button.append(make('span', '', emoji));
    button.append(make('span', 'reaction-count', String(matching.length)));
    button.addEventListener('click', () => addReaction(comment.id, emoji, button));
    actions.append(button);
  }

  if (isRoot) {
    const reply = make('button', 'reply-toggle', replyCount ? `${t.reply} · ${t.replies(replyCount)}` : t.reply);
    reply.type = 'button';
    reply.addEventListener('click', () => {
      const form = card.closest('.review-thread').querySelector('.inline-reply-form');
      form.hidden = !form.hidden;
      if (!form.hidden) form.querySelector('input').focus();
    });
    actions.append(reply);
  }

  const report = make('button', 'report-toggle', t.report);
  report.type = 'button';
  report.addEventListener('click', () => openReportDialog(comment.id, report));
  actions.append(report);
  bodyWrap.append(actions);
  row.append(bodyWrap);
  card.append(row);
  return card;
}

function makeReplyForm(parentId) {
  const form = make('form', 'inline-reply-form');
  form.hidden = true;
  form.innerHTML = `<input name="display_name" minlength="2" maxlength="40" required aria-label="${language().replyName}" placeholder="${language().replyName}"><textarea name="body" minlength="3" maxlength="800" required aria-label="${language().replyPlaceholder}" placeholder="${language().replyPlaceholder}"></textarea><button type="submit">${language().sendReply}</button>`;
  const feedback = make('div', 'reply-status');
  feedback.setAttribute('role', 'status');
  form.append(feedback);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const displayName = String(data.get('display_name') || '').trim();
    const body = String(data.get('body') || '').trim();
    if (displayName.length < 2 || body.length < 3) {
      feedback.textContent = language().fillFields;
      feedback.className = 'reply-status error';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    button.textContent = language().posting;
    try {
      await api('app_comments', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ parent_id: parentId, author_key: visitorKey, display_name: displayName, body, rating: null }),
      });
      form.reset();
      form.hidden = true;
      feedback.textContent = language().replySuccess;
      feedback.className = 'reply-status';
      showToast(language().replySuccess);
      await loadCommunity();
    } catch (error) {
      console.error('Reply submission failed:', error);
      feedback.textContent = String(error.message).includes('Please wait before posting again') ? language().rateLimited : language().replyError;
      feedback.className = 'reply-status error';
    } finally {
      button.disabled = false;
      button.textContent = language().sendReply;
    }
  });
  return form;
}

async function addReaction(commentId, emoji, button) {
  const t = language();
  if (button.getAttribute('aria-pressed') === 'true') {
    showToast(t.alreadyReacted);
    return;
  }
  button.disabled = true;
  try {
    await api('app_comment_reactions', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ comment_id: commentId, voter_key: visitorKey, emoji }),
    });
    await loadCommunity();
  } catch (error) {
    if (String(error.message).includes('23505')) {
      await loadCommunity();
      return;
    }
    console.error('Reaction failed:', error);
    button.disabled = false;
    showToast(t.reactionError);
  }
}

function openReportDialog(commentId, sourceButton) {
  const t = language();
  const overlay = make('div', 'review-report-modal');
  overlay.setAttribute('role', 'presentation');
  const dialog = make('div', 'report-dialog');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'report-title');
  dialog.append(make('h3', '', t.reportTitle));
  dialog.querySelector('h3').id = 'report-title';
  dialog.append(make('p', '', t.reportBody));
  const select = make('select');
  select.setAttribute('aria-label', t.reportTitle);
  for (const [value, label] of [['spam', t.reasonSpam], ['abuse', t.reasonAbuse], ['other', t.reasonOther]]) {
    const option = make('option', '', label);
    option.value = value;
    select.append(option);
  }
  dialog.append(select);
  const actions = make('div', 'report-dialog-actions');
  const cancel = make('button', '', t.cancel);
  const submit = make('button', '', t.sendReport);
  cancel.type = 'button';
  submit.type = 'button';
  actions.append(cancel, submit);
  dialog.append(actions);
  overlay.append(dialog);
  document.body.append(overlay);

  let onEscape;
  const close = () => {
    overlay.remove();
    if (onEscape) document.removeEventListener('keydown', onEscape);
  };
  cancel.addEventListener('click', close);
  overlay.addEventListener('click', (event) => { if (event.target === overlay) close(); });
  onEscape = (event) => {
    if (event.key === 'Escape') {
      close();
      sourceButton.focus();
    }
  };
  document.addEventListener('keydown', onEscape);
  submit.addEventListener('click', async () => {
    submit.disabled = true;
    try {
      await api('app_comment_reports', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ comment_id: commentId, reporter_key: visitorKey, reason: select.value }),
      });
      sourceButton.textContent = language().reported;
      sourceButton.disabled = true;
      showToast(language().reportSuccess);
      close();
    } catch (error) {
      console.error('Report submission failed:', error);
      submit.disabled = false;
      showToast(String(error.message).includes('23505') ? language().reported : language().reportError);
      if (String(error.message).includes('23505')) close();
    }
  });
  cancel.focus();
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('visible'), 4000);
}

document.querySelectorAll('.review-star').forEach((button) => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const value = Number(button.dataset.reviewRating);
    reviewRatingInput.value = String(value);
    reviewStars.forEach((star) => {
      const selected = Number(star.dataset.reviewRating) <= value;
      star.classList.toggle('selected', selected);
      star.setAttribute('aria-pressed', String(Number(star.dataset.reviewRating) === value));
    });
    reviewRatingHint.textContent = language().ratingHint(value);
    reviewStatus.textContent = '';
    reviewStatus.className = 'review-status';
  });
});

reviewBody.addEventListener('input', () => {
  reviewCharCount.textContent = `${reviewBody.value.length} / 800`;
});

document.querySelector('#reviews-refresh').addEventListener('click', loadCommunity);

reviewForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const t = language();
  const data = new FormData(reviewForm);
  if (data.get('website')) return;
  const displayName = String(data.get('display_name') || '').trim();
  const body = String(data.get('body') || '').trim();
  const rating = Number(reviewRatingInput.value);
  if (displayName.length < 2 || !body) {
    reviewStatus.textContent = t.fillFields;
    reviewStatus.className = 'review-status error';
    return;
  }
  if (body.length < 3) {
    reviewStatus.textContent = t.short;
    reviewStatus.className = 'review-status error';
    return;
  }
  if (!rating) {
    reviewStatus.textContent = t.chooseRating;
    reviewStatus.className = 'review-status error';
    return;
  }
  const submit = reviewForm.querySelector('.review-submit');
  const label = submit.querySelector('span:first-child');
  submit.disabled = true;
  label.textContent = t.posting;
  reviewStatus.textContent = '';
  try {
    await api('app_comments', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ parent_id: null, author_key: visitorKey, display_name: displayName, body, rating }),
    });
    reviewForm.reset();
    reviewRatingInput.value = '';
    reviewStars.forEach((star) => {
      star.classList.remove('selected');
      star.setAttribute('aria-pressed', 'false');
    });
    reviewRatingHint.textContent = language().ratingPrompt;
    reviewCharCount.textContent = '0 / 800';
    reviewStatus.textContent = language().postSuccess;
    reviewStatus.className = 'review-status success';
    await loadCommunity();
  } catch (error) {
    console.error('Review submission failed:', error);
    reviewStatus.textContent = String(error.message).includes('Please wait before posting again') ? language().rateLimited : language().postError;
    reviewStatus.className = 'review-status error';
  } finally {
    submit.disabled = false;
    label.textContent = document.documentElement.lang === 'en' ? 'Post your review' : 'রিভিউ প্রকাশ করুন';
  }
});

document.addEventListener('ccp-language-change', renderCommunity);
loadCommunity();
