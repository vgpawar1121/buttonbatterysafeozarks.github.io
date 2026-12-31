(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const checks = [...document.querySelectorAll('.check input')];
  const progress = document.querySelector('.tracker progress');
  const home = checks.find(input => input.value === 'home');
  const homeSteps = [...document.querySelectorAll('#home-panel input')];
  const homeButton = byId('open-home');
  const storageKey = 'bbso.challenge.v1';
  const dialog = document.querySelector('dialog');
  const title = byId('dialog-title');
  const choices = [...byId('choices').querySelectorAll('button')];

  // Store only activity and checklist step identifiers.
  function storageUnavailable() {
    byId('storage').textContent = 'Storage is unavailable. Progress lasts while this page is open.';
  }

  function update(save = true) {
    // A previously checked card alone doesn't establish online completion.
    const steps = homeSteps.filter(input => input.checked).map(input => input.value);
    home.checked = steps.length === homeSteps.length;
    const stepCount = steps.length + ' of ' + homeSteps.length + ' steps completed';
    byId('home-count').textContent = stepCount;
    byId('home-progress').value = steps.length;
    byId('home-print').hidden = !home.checked;
    homeButton.textContent = home.checked ? 'View completed checklist →' :
      steps.length ? 'Continue safety checklist →' : 'Start safety checklist →';
    home.nextElementSibling.textContent = home.checked ? 'Completed' : stepCount;

    const done = checks.filter(input => input.checked).map(input => input.value);
    const earned = done.length === checks.length;
    checks.forEach(input => {
      if (input === home) return;
      const auto = input.hasAttribute('data-auto');
      input.disabled = auto && !input.checked;
      input.nextElementSibling.textContent = input.checked ? 'Completed' :
        auto ? (input.value === 'spot' ? 'Finish the game to complete' : 'Finish the quiz to complete') :
          'Mark as complete';
    });
    progress.value = done.length;
    byId('count').textContent = done.length + ' of ' + checks.length + ' activities completed' +
      (earned ? ' — certificate unlocked!' : '');
    byId('reset').disabled = !done.length && !steps.length;
    byId('reward').textContent = earned ? 'Get your certificate ↓' : 'See the champion certificate ↓';
    byId('award-title').textContent = earned ? 'You’re a Button Battery Safety Champion!' : 'Button Battery Safety Champion';
    byId('locked').hidden = earned;
    byId('unlocked').hidden = !earned;
    if (!earned) {
      byId('name').value = '';
      byId('result').textContent = '';
      byId('blank').hidden = true;
    }
    if (!save) return;
    try {
      if (done.length || steps.length) localStorage.setItem(storageKey, JSON.stringify([...done, ...steps]));
      else localStorage.removeItem(storageKey);
    } catch {
      storageUnavailable();
    }
  }

  let saved = [];
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (Array.isArray(data)) saved = data;
      } catch { /* Ignore malformed progress. */ }
    }
  } catch {
    storageUnavailable();
  }
  function showPrintOption() {
    const heading = byId('home-complete');
    heading.focus();
    heading.scrollIntoView({ block: 'start' });
  }

  [...checks, ...homeSteps].forEach(input => {
    input.checked = saved.includes(input.value);
    input.addEventListener('change', () => {
      update();
      if (homeSteps.includes(input) && home.checked) showPrintOption();
    });
  });
  checks.forEach(input => { input.parentElement.hidden = false; });
  update(false);
  document.querySelector('.tracker').hidden = false;

  // Alternate electronic and ordinary objects so the answers aren't grouped.
  const pictures = [
    ['Remote control', true, 'Some small remotes use button batteries. Others use larger batteries.', 'guide.svg#control'],
    ['Paper notebook', false, 'An ordinary paper notebook has no electronic parts.', 'activities.svg#notebook'],
    ['Car key fob', true, 'A coin battery can power the buttons that unlock a car.', 'guide.svg#fob'],
    ['Digital thermometer', true, 'Some thermometers use a small round battery to power the display.', 'activities.svg#thermometer'],
    ['Wooden spoon', false, 'A plain wooden spoon has no battery or electronics.', 'activities.svg#spoon'],
    ['Musical greeting card', true, 'Small batteries can power the music inside a card.', 'activities.svg#card'],
    ['Calculator', true, 'Some calculators use button batteries, even when they also use sunlight.', 'activities.svg#calculator'],
    ['Plain pillow', false, 'This ordinary fabric pillow has no lights, sounds or electronics.', 'activities.svg#pillow'],
    ['Wristwatch', true, 'Many watches use a tiny battery to keep time.', 'activities.svg#watch'],
    ['Flameless candle', true, 'Some small electric candles use coin batteries to light up.', 'activities.svg#candle'],
    ['Wooden pencil', false, 'This plain pencil makes marks with graphite and needs no power.', 'activities.svg#pencil'],
    ['Kitchen scale', true, 'A digital scale may use a coin battery to power its screen.', 'guide.svg#balance']
  ];
  const questions = [
    ['Used button batteries can still be dangerous.', true, 'Even a used battery can have enough charge to cause serious burns if swallowed.'],
    ['All battery-powered devices have child-resistant compartments.', false, 'Some covers are easy to open or may be damaged. Adults should check that covers are secure.'],
    ['Children may initially show no symptoms after swallowing a button battery.', true, 'A child can look well while a battery causes injury. Seek emergency medical care immediately.'],
    ['Only toys contain button batteries.', false, 'Key fobs, watches and other everyday devices can also use them.'],
    ['Suspected button battery ingestion requires immediate emergency medical evaluation.', true, 'If someone may have swallowed a battery, get emergency medical care right away. Never wait for symptoms.'],
    ['Spare batteries should be stored securely, away from children.', true, 'Adults should keep new and used batteries out of children’s sight and reach.']
  ];

  let game, items, index, score;
  function showQuestion() {
    const [prompt, , , image] = items[index];
    byId('step').textContent = (game ? 'Picture ' : 'Question ') + (index + 1) + ' of ' + items.length;
    title.textContent = game ? 'Could this item contain a button battery?' : prompt;
    title.setAttribute('aria-describedby', game ? 'step object' : 'step');
    byId('picture').hidden = !game;
    if (game) {
      byId('object').textContent = prompt;
      document.querySelector('#picture use').setAttribute('href', 'art/' + image);
    }
    byId('choices').hidden = false;
    choices.forEach((button, i) => {
      button.textContent = game ? ['Yes', 'No'][i] : ['True', 'False'][i];
      button.disabled = false;
      button.removeAttribute('aria-pressed');
    });
    byId('feedback').textContent = '';
    byId('advance').hidden = true;
    byId('finish').hidden = true;
    byId('next').textContent = game ? 'Next picture →' : 'Next question →';
    title.focus();
    dialog.scrollTop = 0;
  }

  function start() {
    index = 0;
    score = 0;
    showQuestion();
  }

  choices.forEach((choice, i) => choice.addEventListener('click', () => {
    const [, answer, reason] = items[index];
    const right = (i === 0) === answer;
    if (right) score++;
    choices.forEach(button => {
      button.disabled = true;
      button.setAttribute('aria-pressed', String(button === choice));
    });
    const correct = game ? (answer ? 'Yes' : 'No') : (answer ? 'True' : 'False');
    byId('feedback').textContent = (right ? 'Correct! ' : 'The answer is ' + correct + '. ') + reason;
    byId('advance').hidden = false;
    index++;
    if (index === items.length) {
      checks.find(input => input.value === (game ? 'spot' : 'quiz')).checked = true;
      update();
      byId('step').textContent = 'Activity complete';
      byId('feedback').textContent += ' Final score: ' + score + ' out of ' + items.length + '.';
      byId('next').textContent = game ? 'Play again' : 'Retake quiz';
      byId('finish').hidden = false;
      if (!byId('unlocked').hidden) byId('feedback').textContent += ' Your certificate is unlocked!';
      byId('finish').focus();
    } else {
      byId('next').focus();
    }
  }));
  byId('next').addEventListener('click', () => index === items.length ? start() : showQuestion());

  const headings = {
    home: 'Household Safety Checklist',
    talk: 'Family Safety Talk', share: 'Three facts to share', reset: 'Reset your progress?'
  };
  document.querySelectorAll('[data-open]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const activity = button.dataset.open;
      const panel = { home: 'home-panel', reset: 'reset-panel', talk: 'talk', share: 'share' }[activity] || 'round';
      for (const id of ['home-panel', 'talk', 'share', 'reset-panel', 'round']) byId(id).hidden = id !== panel;
      byId('step').textContent = activity === 'home' ? 'Adult-led · 10 minutes' : 'Activities & Challenges';
      title.removeAttribute('aria-describedby');
      title.textContent = headings[activity] || '';
      dialog.showModal();
      if (panel === 'round') {
        game = activity === 'game';
        items = game ? pictures : questions;
        start();
      } else if (activity === 'home' && home.checked) {
        showPrintOption();
      } else {
        title.focus();
        dialog.scrollTop = 0;
      }
    });
  });
  if (location.hash === '#household-checklist') {
    // Wait for the browser to finish moving focus to the URL fragment.
    window.addEventListener('pageshow', () => {
      homeButton.focus();
      homeButton.click();
    }, { once: true });
  }
  for (const id of ['close', 'keep', 'finish', 'home-back']) byId(id).addEventListener('click', () => dialog.close());
  byId('confirm').addEventListener('click', () => {
    dialog.close();
    [...checks, ...homeSteps].forEach(input => { input.checked = false; });
    update();
    byId('reward').focus();
  });

  // Use the browser's font fallback for names in different writing systems.
  // The name is drawn in memory and never appears in a request or filename.
  async function personalize(name) {
    if (!window.PDFLib) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'vendor/pdf-lib-1.17.1.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    const response = await fetch(byId('blank').href);
    if (!response.ok) throw new Error('Certificate unavailable');
    const pdf = await window.PDFLib.PDFDocument.load(await response.arrayBuffer());
    await document.fonts.ready;
    const canvas = document.createElement('canvas');
    canvas.width = 2304;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1a365d';
    const font = size => '600 ' + size + 'px "Source Serif 4", Georgia, serif';
    ctx.font = font(144);
    const size = Math.floor(144 * 2256 / ctx.measureText(name).width);
    if (size < 68) {
      // Balance unusually long names across two lines, preferring a word break.
      const chars = Array.from(name);
      const middle = Math.floor(chars.length / 2);
      let split = middle;
      for (let i = 0; i <= middle / 3; i++) {
        if (chars[middle + i] === ' ') { split = middle + i; break; }
        if (chars[middle - i] === ' ') { split = middle - i; break; }
      }
      ctx.font = font(80);
      ctx.fillText(chars.slice(0, split).join('').trim(), 1152, 72, 2256);
      ctx.fillText(chars.slice(split).join('').trim(), 1152, 172, 2256);
    } else {
      ctx.font = font(Math.min(size, 144));
      ctx.fillText(name, 1152, 124, 2256);
    }
    const ink = await pdf.embedPng(canvas.toDataURL('image/png'));
    // Coordinates in points from the lower left of the landscape Letter PDF.
    pdf.getPage(0).drawImage(ink, { x: 108, y: 223, width: 576, height: 60 });
    return new Blob([await pdf.save()], { type: 'application/pdf' });
  }

  byId('download').addEventListener('click', async () => {
    if (byId('unlocked').hidden) return;
    const name = byId('name').value.trim();
    const message = byId('result');
    byId('blank').hidden = true;
    message.textContent = '';
    if (!name) return byId('blank').click();
    byId('download').disabled = true;
    message.textContent = 'Preparing your PDF…';
    try {
      const file = await personalize(name);
      if (byId('unlocked').hidden) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'safety-champion.pdf';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      message.textContent = 'Your certificate is ready.';
    } catch {
      if (byId('unlocked').hidden) return;
      message.textContent = 'Couldn’t personalize the certificate. Try again or write your name by hand.';
      byId('blank').hidden = false;
    } finally {
      byId('download').disabled = false;
    }
  });
})();
