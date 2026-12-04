// Builds the cards (hypiva.com/influencers and the "Our UGC creators" block on the UGC page) and each person's own page
// (hypiva.com/influencers/<slug>) from influencers-data.js. One profile per person, whichever page you click from.
// The profile pages are also written as real HTML at build time (scripts/influencer-pages.mjs uses profileHTML below),
// so search engines see them without running JavaScript. Runs before lang.js, so data-nl / data-fr texts get switched too.
(function (root) {
  function esc(s) { return String(s || '').replace(/[<>"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(o) { return o ? ' data-nl="' + esc(o.nl) + '" data-fr="' + esc(o.fr) + '">' + (o.en || '') : '>'; }
  function tags(p, cls) { return p.tags.map(function (x) { return '<span class="' + cls + '"' + t(x) + '</span>'; }).join(''); }
  function has(p, s) { return (p.services || ['influencer']).indexOf(s) >= 0; }

  // The request form, the same one as on the other pages (contact.js sends it to the "brand-lead" function).
  function formHTML(p) {
    var mail = p && p.email || 'patrick@hypiva.com';
    var topic = p ? 'Influencer: ' + p.name : 'Influencer';
    return '<form id="leadForm" class="lead" novalidate data-lang="en" data-topic="' + esc(topic) + '">' +
      '<div class="row2">' +
        '<label><span data-nl="Je naam" data-fr="Votre nom">Your name</span><input name="name" required maxlength="100" autocomplete="name"></label>' +
        '<label><span data-nl="E-mail" data-fr="E-mail">Email</span><input name="email" type="email" required maxlength="200" autocomplete="email"></label>' +
      '</div>' +
      '<label><span data-nl="Bedrijf, merk of zaak" data-fr="Entreprise, marque ou commerce">Company, brand or venue</span><input name="company" maxlength="120" autocomplete="organization"></label>' +
      '<label><span data-nl="Wat wil je promoten?" data-fr="Que voulez-vous promouvoir ?">What do you want to promote?</span><textarea name="message" rows="4" maxlength="1900"></textarea></label>' +
      '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<button class="btn primary" type="submit" data-nl="Verstuur" data-fr="Envoyer la demande">Send request</button>' +
      '<p class="formmsg" id="leadMsg" role="status"></p>' +
    '</form>' +
    '<p class="note"><span data-nl="Liever mailen?" data-fr="Vous préférez l&#39;e-mail ?">Prefer email?</span> <a href="mailto:' + esc(mail) + '?subject=' + encodeURIComponent('Samenwerking' + (p ? ' met ' + p.name : '')) + '" style="color:var(--accent);font-weight:700">' + esc(mail) + '</a></p>' +
    '<p class="note" data-nl="Samenwerkingen lopen altijd via Hypiva. Persoonlijk contact met de ' + (p ? 'creator' : 'influencer') + ', ook via DM, is niet toegestaan." data-fr="Les collaborations passent toujours par Hypiva. Le contact personnel avec ' + (p ? 'le créateur' : 'l&#39;influenceur') + ', y compris par message privé, n&#39;est pas autorisé.">Collaborations always go through Hypiva. Contacting the ' + (p ? 'creator' : 'influencer') + ' personally, including via DM, is not allowed.</p>';
  }

  // A person's profile: photo, labels, name, a short line, the big numbers, text, tags, buttons, gallery,
  // the two ways to work together and the request form.
  function profileHTML(p) {
    var badges = (has(p, 'influencer') ? '<span class="badge">Influencer</span>' : '') +
      (has(p, 'ugc') ? '<span class="badge" data-nl="UGC-creator" data-fr="Créatrice UGC">UGC creator</span>' : '');
    var nums = has(p, 'influencer') ? '<div class="pnums">' +
      '<div><b>' + esc(p.followers).toUpperCase().replace('+', '<i>+</i>') + '</b><span data-nl="volgers op ' + esc(p.platform) + '" data-fr="abonnés sur ' + esc(p.platform) + '">followers on ' + esc(p.platform) + '</span></div>' +
      (p.likes ? '<div><b class="out">' + esc(p.likes) + '</b><span data-nl="likes op ' + esc(p.platform) + '" data-fr="likes sur ' + esc(p.platform) + '">likes on ' + esc(p.platform) + '</span></div>' : '') + '</div>' : '';
    var stats = '<div class="stats">' +
      '<div><span' + t(p.language) + '</span></div>' +
      (p.region ? '<div><span' + t(p.region) + '</span></div>' : '') + '</div>';
    var ways = (has(p, 'influencer') && has(p, 'ugc')) ? '<div class="pways"><h2 data-nl="Twee manieren <span class=\'hl\'>om samen te werken.</span>" data-fr="Deux façons <span class=\'hl\'>de collaborer.</span>">Two ways <span class="hl">to work together.</span></h2><div class="pway2">' +
      '<div class="pway"><span class="n" data-nl="01 · BEREIK" data-fr="01 · PORTÉE">01 · REACH</span><h3 data-nl="Influencerposts" data-fr="Posts d&#39;influence">Influencer posts</h3><p data-nl="Jouw merk in de eigen stijl van ' + esc(p.name) + ', voor ' + esc(p.followers) + ' volgers op ' + esc(p.platform) + '." data-fr="Votre marque dans le style de ' + esc(p.name) + ', pour ' + esc(p.followers) + ' abonnés sur ' + esc(p.platform) + '.">Your brand in ' + esc(p.name) + '&#39;s own style, for ' + esc(p.followers) + ' followers on ' + esc(p.platform) + '.</p></div>' +
      '<div class="pway"><span class="n" data-nl="02 · CONTENT" data-fr="02 · CONTENU">02 · CONTENT</span><h3 data-nl="UGC-video&#39;s" data-fr="Vidéos UGC">UGC videos</h3><p data-nl="Echte video&#39;s voor je eigen kanalen en advertenties." data-fr="De vraies vidéos pour vos propres canaux et publicités.">Real videos for your own channels and ads.</p></div></div></div>' : '';
    return '<a class="back" href="/influencers" data-nl="← Alle influencers" data-fr="← Tous les influenceurs">← All influencers</a>' +
      '<div class="phero">' +
        '<div class="pphoto"><img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" style="object-position:' + esc(p.photoPos || '50% 25%') + '"></div>' +
        '<div><div class="badges">' + badges + '</div><h1>' + esc(p.name) + '</h1>' +
        (p.tagline ? '<p class="pline"' + t(p.tagline) + '</p>' : '') + nums +
        '<p class="pabout"' + t(p.about) + '</p>' + stats +
        '<div class="ptags">' + tags(p, 'ptag') + '</div>' +
        '<div class="ctas"><a class="btn primary" href="#contact" data-nl="Samenwerken met ' + esc(p.name) + ' →" data-fr="Collaborer avec ' + esc(p.name) + ' →">Work with ' + esc(p.name) + ' →</a>' +
        (p.tiktok && has(p, 'influencer') ? '<a class="btn ghost" href="' + esc(p.tiktok) + '" target="_blank" rel="noopener">TikTok ↗</a>' : '') + '</div></div>' +
      '</div>' +
      (p.gallery && p.gallery.length ? '<div class="pgal">' + p.gallery.map(function (g, i) { return '<img src="' + esc(g) + '" alt="' + esc(p.name) + '" loading="lazy"' + (i === 0 ? ' class="wide"' : '') + '>'; }).join('') + '</div>' : '') +
      (p.videos && p.videos.length ? '<div class="pvids"><h2 data-nl="Echte <span class=\'hl\'>video&#39;s.</span>" data-fr="De vraies <span class=\'hl\'>vidéos.</span>">Real <span class="hl">videos.</span></h2><div class="pvgrid">' + p.videos.map(function (v) {
        return '<figure class="pvid"><video src="' + esc(v.src) + '" poster="' + esc(v.poster) + '" muted loop playsinline controls preload="none"></video><figcaption' + t(v.label) + '</figcaption></figure>';
      }).join('') + '</div></div>' : '') +
      ways +
      '<div class="final pform" id="contact"><h2 data-nl="Samenwerken <span class=\'hl\'>met ' + esc(p.name) + '?</span>" data-fr="Collaborer <span class=\'hl\'>avec ' + esc(p.name) + ' ?</span>">Work <span class="hl">with ' + esc(p.name) + '?</span></h2>' +
        '<p data-nl="Vertel kort over je merk of zaak en wat je in gedachten hebt. We reageren meestal binnen een dag." data-fr="Présentez brièvement votre marque ou commerce et votre idée. Nous répondons généralement sous un jour.">Tell us briefly about your brand or venue and what you have in mind. We usually reply within a day.</p>' +
        formHTML(p) + '</div>';
  }

  root.HypivaInfluencers = { profileHTML: profileHTML, formHTML: formHTML };
  if (typeof document === 'undefined') return; // used at build time, no page here

  // Profile videos: play muted while on screen, pause when scrolled away.
  function watchVideos() {
    if (!('IntersectionObserver' in window)) return;
    document.querySelectorAll('.pvid video').forEach(function (v) {
      if (v.dataset.watched) return; v.dataset.watched = '1';
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }, { threshold: 0.4 }).observe(v);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchVideos); else watchVideos();
  setTimeout(watchVideos, 1500);

  var list = root.HYPIVA_INFLUENCERS || [];

  document.querySelectorAll('[data-infgrid]').forEach(function (grid) {
    var service = grid.getAttribute('data-infgrid');
    var from = service === 'ugc' ? '?from=ugc' : '';
    var people = list.filter(function (p) { return has(p, service); });
    if (!people.length) { var sec = grid.closest('[data-hide-empty]'); if (sec) sec.hidden = true; return; }
    grid.innerHTML = people.map(function (p) {
      var meta = service === 'ugc'
        ? '<span data-nl="UGC-creator" data-fr="Créatrice UGC">UGC creator</span> · <span' + t(p.language) + '</span>'
        : esc(p.followers) + ' <span data-nl="volgers op" data-fr="abonnés sur">followers on</span> ' + esc(p.platform) + ' · <span' + t(p.language) + '</span>';
      return '<a class="cr" href="/influencers/' + esc(p.slug) + from + '">' +
        '<div class="ph"><img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" loading="lazy" style="object-position:' + esc(p.photoPos || '50% 25%') + '"><span class="go" data-nl="Bekijk profiel →" data-fr="Voir le profil →">View profile →</span></div>' +
        '<div class="bd"><h3>' + esc(p.name) + '</h3><div class="meta">' + meta + '</div>' +
        '<div class="ctags">' + tags(p, 'ctag') + '</div></div></a>';
    }).join('') + grid.innerHTML;
  });

  // The request form on the influencers overview.
  var slot = document.getElementById('infForm');
  if (slot && !slot.firstChild) slot.innerHTML = formHTML(null);

  var prof = document.getElementById('infProfile');
  if (prof) {
    var fromUgc = new URLSearchParams(location.search).get('from') === 'ugc';
    if (!prof.querySelector('.phero')) {
      // Fallback when the page was not built ahead (e.g. a new person before the next deploy).
      var slug = (location.pathname.match(/\/influencers\/([a-z0-9-]+)/) || [])[1] || new URLSearchParams(location.search).get('id');
      var p = list.filter(function (x) { return x.slug === slug; })[0];
      if (!p) { location.replace('/influencers'); return; }
      document.title = p.name + ' | Hypiva';
      document.documentElement.setAttribute('data-nl-title', p.name + ' | Creator bij Hypiva');
      document.documentElement.setAttribute('data-fr-title', p.name + ' | Créatrice chez Hypiva');
      prof.innerHTML = profileHTML(p);
    }
    if (fromUgc) {
      var back = prof.querySelector('.back');
      if (back) {
        back.setAttribute('href', '/ugc#ugc-creators');
        back.setAttribute('data-nl', '← Alle UGC-creators');
        back.setAttribute('data-fr', '← Tous les créateurs UGC');
        back.textContent = '← All UGC creators';
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
