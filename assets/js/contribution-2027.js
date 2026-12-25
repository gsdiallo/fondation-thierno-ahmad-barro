/* Contribution 2027 — préparation d'un courriel de don, sans paiement en ligne.
   Aucun encaissement, aucune transmission automatique : le client de messagerie
   de la personne s'ouvre avec un message prérempli, qu'elle reste libre d'envoyer. */
(function () {
  'use strict';

  var form = document.querySelector('[data-don-form]');
  if (!form) return;

  var amount = form.querySelector('#don-montant');
  var email = form.querySelector('#don-email');
  var allocation = form.querySelector('#don-affectation');
  var error = form.querySelector('[data-don-error]');
  var status = form.querySelector('[data-don-status]');
  var radios = Array.prototype.slice.call(form.querySelectorAll('input[name="montant-choisi"]'));
  var fallback = null;
  if (!amount || !email || !allocation || !error || !status) return;

  var CONTACT = 'contact@fondationthiernobarro.org';

  function formatAmount(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    amount.removeAttribute('aria-invalid');
    email.removeAttribute('aria-invalid');
  }

  function hideStatus() {
    status.hidden = true;
    status.textContent = '';
    fallback = null;
  }

  function invalidate() {
    clearError();
    hideStatus();
  }

  function fail(message, field) {
    error.textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }

  function validEmail(value) {
    var candidate = value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate);
  }

  function showReady(mailto) {
    status.textContent = '';
    var text = document.createElement('p');
    text.textContent = 'Votre message est prêt dans votre messagerie. Si elle ne s’ouvre pas, utilisez le lien ci-dessous pour nous l’envoyer.';
    var link = document.createElement('a');
    link.href = mailto;
    link.textContent = 'Ouvrir le courriel prérempli';
    link.setAttribute('data-don-fallback', '');
    status.appendChild(text);
    status.appendChild(link);
    status.hidden = false;
    fallback = link;
    form.dataset.lastMailto = mailto;
  }

  radios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (!radio.checked) return;
      amount.value = radio.value;
      invalidate();
    });
  });

  amount.addEventListener('input', function () {
    var current = Number(amount.value);
    radios.forEach(function (radio) {
      radio.checked = amount.value !== '' && Number(radio.value) === current;
    });
    invalidate();
  });

  email.addEventListener('input', invalidate);
  allocation.addEventListener('change', invalidate);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    invalidate();

    var raw = amount.value.trim();
    var n = Number(raw);
    if (!raw || !isFinite(n) || n <= 0 || n % 1 !== 0) {
      fail('Saisissez un montant en FCFA : un nombre entier supérieur à zéro.', amount);
      return;
    }

    if (!validEmail(email.value)) {
      fail('Saisissez une adresse e-mail valide, par exemple prenom.nom@exemple.sn.', email);
      return;
    }

    var affectation = allocation.options[allocation.selectedIndex] ? allocation.options[allocation.selectedIndex].text : allocation.value;
    var montantTexte = formatAmount(n) + ' FCFA';
    var subject = 'Demande de don — ' + montantTexte + ' — ' + affectation;
    var lines = [
      'Bonjour,',
      '',
      'Je souhaite soutenir la Fondation Thierno Ahmad Barro.',
      '',
      'Montant du don : ' + montantTexte,
      'Affectation souhaitée : ' + affectation,
      'Mon adresse e-mail : ' + email.value.trim(),
      '',
      'Le paiement en ligne n’est pas encore actif : pouvez-vous m’indiquer les modalités officielles pour effectuer ce don ?',
      '',
      'Merci.'
    ];
    var mailto = 'mailto:' + CONTACT + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));

    showReady(mailto);
    window.location.href = mailto;
  });

  /* Si le navigateur revient en arrière, on repart d'un formulaire lisible. */
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      invalidate();
    }
  });
})();
