(function () {
  'use strict';
  var attempts = 0;
  var maxAttempts = 60;
  var retryDelay = 300;

  function initChristmasWheel() {
    var hero = document.getElementById('stgChristmasWheel');
    var wheel = document.getElementById('stgChristmasDisc');
    var start = document.getElementById('stgChristmasStart');
    var note = document.getElementById('stgChristmasNote');
    var result = document.getElementById('stgChristmasResult');
    var badge = document.getElementById('stgChristmasBadge');
    var title = document.getElementById('stgChristmasTitle');
    var text = document.getElementById('stgChristmasText');
    var action = document.getElementById('stgChristmasAction');
    var voucherWrap = document.getElementById('stgChristmasVoucherWrap');
    var voucher = document.getElementById('stgChristmasVoucher');
    var prize = document.getElementById('stgChristmasPrize');
    var confetti = document.getElementById('stgChristmasConfetti');
    if (!hero || !wheel || !start || !note || !result || !badge || !title || !text || !action || !voucherWrap || !voucher || !prize || !confetti) {
      if (++attempts < maxAttempts) setTimeout(initChristmasWheel, retryDelay);
      return;
    }
    if (hero.getAttribute('data-stg-initialized') === 'true') return;

    // Vastgelegde uitkomst uit het gebruikersveld, geen trekking in JavaScript.
    // Met de pijl bovenaan is de uitlijning op desktop en mobiel hetzelfde.
    var rotations = { 10: 0, 20: 288, 50: 216, 100: 144, 0: 72 };
    var started = false;

    function readPrize(value) {
      var match = String(value || '').trim().match(/^(0|10|20|50|100)(?:[.,]0+)?(?:\s+(?:Lions?|Lion punten|punten))?$/i);
      var parsed = match ? Number(match[1]) : 0;
      return Object.prototype.hasOwnProperty.call(rotations, parsed) ? parsed : 0;
    }
    function unresolved(value) {
      return /\{\s*User\./i.test(value);
    }
    function createConfetti() {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var colors = ['#d7b773', '#fff4d8', '#822c41', '#234b40', '#f2d798'];
      confetti.innerHTML = '';
      for (var i = 0; i < 110; i++) {
        var piece = document.createElement('i');
        piece.style.setProperty('--left', Math.random() * 100 + '%');
        piece.style.setProperty('--w', (5 + Math.random() * 7) + 'px');
        piece.style.setProperty('--h', (7 + Math.random() * 11) + 'px');
        piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
        piece.style.setProperty('--radius', i % 4 === 0 ? '50%' : '1px');
        piece.style.setProperty('--duration', (3 + Math.random() * 2) + 's');
        piece.style.setProperty('--wait', Math.random() * 1.4 + 's');
        piece.style.setProperty('--drift', (Math.random() * 200 - 100) + 'px');
        piece.style.setProperty('--turn', (360 + Math.random() * 720) + 'deg');
        confetti.appendChild(piece);
      }
      setTimeout(function () { confetti.innerHTML = ''; }, 6700);
    }

    var isBelgium = /(^|\.)my-stglions\.be$/i.test(window.location.hostname);
    var homeUrl = isBelgium ? 'https://www.my-stglions.be/Content/homepage/' : 'https://www.my-stglions.nl/';
    var voucherUrl = '/Voucher/';
    if (unresolved(prize.textContent || '')) {
      if (++attempts < maxAttempts) {
        setTimeout(initChristmasWheel, retryDelay);
      } else {
        note.textContent = 'Het kerstrad is momenteel niet beschikbaar. Probeer het later opnieuw.';
      }
      return;
    }
    hero.setAttribute('data-stg-initialized', 'true');

    start.disabled = false;
    note.textContent = 'Klik en ontdek jouw kerstverrassing.';

    start.addEventListener('click', function () {
      if (started) return;
      started = true;
      start.disabled = true;
      start.textContent = 'Het rad draait...';
      note.textContent = 'Even geduld...';
      hero.classList.add('stg-spinning');
      result.hidden = true;
      confetti.innerHTML = '';

      var prizeValue = readPrize(prize.textContent);
      var voucherCode = (voucher.textContent || '').trim();
      var isWinner = prizeValue > 0;
      var validVoucher = voucherCode && !unresolved(voucherCode);
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var spinDuration = reduced ? 0 : 4200;
      var finalRotation = 360 * 3 + rotations[prizeValue];

      setTimeout(function () {
        wheel.style.setProperty('--stg-rotation', finalRotation + 'deg');
        wheel.style.setProperty('--stg-counter-rotation', -finalRotation + 'deg');
      }, 100);

      setTimeout(function () {
        hero.classList.remove('stg-spinning');
        hero.classList.add('stg-finished');
        badge.textContent = isWinner ? 'GEFELICITEERD!' : 'HELAAS!';
        title.textContent = isWinner ? 'Je hebt ' + prizeValue + ' Lion punten gewonnen!' : 'Helaas, geen prijs deze keer.';
        if (isWinner && validVoucher) {
          text.textContent = 'Kopieer je persoonlijke code en verzilver deze via Voucher claimen. De code is eenmalig te gebruiken.';
          voucher.textContent = voucherCode;
          voucherWrap.hidden = false;
          action.textContent = 'Voucher claimen';
          action.href = voucherUrl;
        } else {
          voucherWrap.hidden = true;
          text.textContent = isWinner
            ? 'Je vouchercode is helaas niet beschikbaar. Neem contact op met Club Lions om je prijs te verzilveren.'
            : 'Dit keer geen Lion punten, maar blijf Club Lions volgen. Er komen regelmatig nieuwe acties en beloningen. Fijne feestdagen!';
          action.textContent = 'Terug naar Club Lions';
          action.href = homeUrl;
        }
        start.hidden = true;
        note.hidden = true;
        result.hidden = false;
        if (isWinner) createConfetti();
      }, 100 + spinDuration);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmasWheel);
  } else {
    initChristmasWheel();
  }
})();
