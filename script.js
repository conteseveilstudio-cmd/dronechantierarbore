// Menu mobile
const bouton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');
if (bouton && menu) {
  bouton.addEventListener('click', () => {
    const ouvert = menu.classList.toggle('ouvert');
    bouton.setAttribute('aria-expanded', ouvert);
  });
}
// Année dans le pied de page
document.querySelectorAll('.annee').forEach(e => e.textContent = new Date().getFullYear());
// Vidéos YouTube : chargées seulement au clic (page plus rapide)
document.querySelectorAll('.video').forEach(v => {
  v.querySelector('button').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.id + '?autoplay=1&rel=0';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.title = v.querySelector('figcaption').textContent;
    v.querySelector('button').replaceWith(f);
  });
});

// Formulaire de soumission : envoi sans quitter la page (sans JavaScript, l'envoi normal fonctionne encore)
const formulaire = document.querySelector('#demande');
if (formulaire && window.fetch) {
  const ouverture = Date.now();
  const etat = formulaire.querySelector('.etat-envoi');
  const envoyer = formulaire.querySelector('button[type="submit"]');
  const dire = (texte, classe) => { etat.className = 'etat-envoi ' + classe; etat.textContent = texte; };
  const joindre = 'appelez-nous au ' + etat.dataset.tel + ' ou écrivez à ' + etat.dataset.mail + '.';
  formulaire.addEventListener('submit', async e => {
    e.preventDefault();
    if (envoyer.disabled) return;
    const donnees = Object.fromEntries(new FormData(formulaire));
    // Pièges à robots : champ caché rempli, ou formulaire envoyé en moins de 3 secondes
    if (donnees.botcheck || Date.now() - ouverture < 3000) {
      dire('Envoi trop rapide. Attendez quelques secondes et réessayez.', 'erreur');
      return;
    }
    envoyer.disabled = true;
    dire('Envoi en cours… Cela peut prendre jusqu\'à une minute. Ne fermez pas la page.', '');
    const arret = new AbortController();
    const minuterie = setTimeout(() => arret.abort(), 60000);
    try {
      const r = await fetch(formulaire.action, {
        method: 'POST', signal: arret.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(donnees)
      });
      const rep = await r.json();
      if (!r.ok || String(rep.success) !== 'true') throw new Error('refus');
      formulaire.reset();
      dire('Merci ! Votre demande est envoyée. On vous revient rapidement.', 'ok');
    } catch (err) {
      dire(err.name === 'AbortError'
        ? 'L\'envoi est plus long que prévu et nous ne pouvons pas le confirmer. Pour être certain, ' + joindre
        : 'La demande n\'a pas pu être envoyée. Réessayez, ou ' + joindre, 'erreur');
    } finally {
      clearTimeout(minuterie);
      envoyer.disabled = false;
      etat.focus();
    }
  });
}
