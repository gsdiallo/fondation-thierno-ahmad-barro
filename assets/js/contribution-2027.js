/* Contribution 2027 — préparation d'un courriel de don, sans paiement en ligne.
   Aucun encaissement, aucune transmission automatique : le client de messagerie
   de la personne s'ouvre avec un message prérempli, qu'elle reste libre d'envoyer. */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'fr').toLowerCase().slice(0, 2);
  var TXT = {
  "fr": {
    "ready": "Votre message est prêt dans votre messagerie. Si elle ne s’ouvre pas, utilisez le lien ci-dessous pour nous l’envoyer.",
    "fallback": "Ouvrir le courriel prérempli",
    "errorAmount": "Saisissez un montant en FCFA : un nombre entier supérieur à zéro.",
    "errorEmail": "Saisissez une adresse e-mail valide, par exemple prenom.nom@exemple.sn.",
    "subjectPrefix": "Demande de don — ",
    "greeting": "Bonjour,",
    "intro": "Je souhaite soutenir la Fondation Thierno Ahmad Barro.",
    "amountLabel": "Montant du don : ",
    "allocationLabel": "Affectation souhaitée : ",
    "emailLabel": "Mon adresse e-mail : ",
    "question": "Le paiement en ligne n’est pas encore actif : pouvez-vous m’indiquer les modalités officielles pour effectuer ce don ?",
    "thanks": "Merci."
  },
  "en": {
    "ready": "Your message is ready in your email app. If it does not open, use the link below to send it to us.",
    "fallback": "Open the pre-filled email",
    "errorAmount": "Enter an amount in FCFA: a whole number greater than zero.",
    "errorEmail": "Enter a valid email address, for example firstname.lastname@example.com.",
    "subjectPrefix": "Donation request — ",
    "greeting": "Hello,",
    "intro": "I would like to support the Fondation Thierno Ahmad Barro.",
    "amountLabel": "Donation amount: ",
    "allocationLabel": "Intended allocation: ",
    "emailLabel": "My email address: ",
    "question": "Online payment is not yet active: could you tell me the official ways to make this donation?",
    "thanks": "Thank you."
  },
  "ar": {
    "ready": "رسالتك جاهزة في تطبيق البريد الإلكتروني. إذا لم يفتح، استخدم الرابط أدناه لإرسالها إلينا.",
    "fallback": "فتح البريد الإلكتروني المُعبأ مسبقًا",
    "errorAmount": "أدخل مبلغًا بعملة الفرنك الأفريقي (FCFA): عدد صحيح أكبر من صفر.",
    "errorEmail": "أدخل بريدًا إلكترونيًا صالحًا، مثل firstname.lastname@example.com.",
    "subjectPrefix": "طلب تبرع — ",
    "greeting": "مرحبًا،",
    "intro": "أود دعم مؤسسة تيرنو أحمد بارو.",
    "amountLabel": "مبلغ التبرع: ",
    "allocationLabel": "التخصيص المطلوب: ",
    "emailLabel": "بريدي الإلكتروني: ",
    "question": "الدفع عبر الإنترنت غير مفعّل بعد: هل يمكنكم إطلاعي على الطرق الرسمية لإتمام هذا التبرع؟",
    "thanks": "شكرًا."
  }
};
  TXT = TXT[LANG] || TXT.fr;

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
    text.textContent = TXT.ready;
    var link = document.createElement('a');
    link.href = mailto;
    link.textContent = TXT.fallback;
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
      fail(TXT.errorAmount, amount);
      return;
    }

    if (!validEmail(email.value)) {
      fail(TXT.errorEmail, email);
      return;
    }

    var affectation = allocation.options[allocation.selectedIndex] ? allocation.options[allocation.selectedIndex].text : allocation.value;
    var montantTexte = formatAmount(n) + ' FCFA';
    var subject = TXT.subjectPrefix + montantTexte + ' — ' + affectation;
    var lines = [
      TXT.greeting,
      '',
      TXT.intro,
      '',
      TXT.amountLabel + montantTexte,
      TXT.allocationLabel + affectation,
      TXT.emailLabel + email.value.trim(),
      '',
      TXT.question,
      '',
      TXT.thanks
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
