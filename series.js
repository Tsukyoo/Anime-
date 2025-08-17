let allSeries = [];
let filteredSeries = [];
let currentAnimeName = null;
let currentEpisodeTitle = null;
let currentAnime = null;
let currentPage = 1;
let currentLang = "VOSTFR";
let filterVF = true;
let filterVOSTFR = true;
const perPage = 35; // ✅ max 35 séries par page


// ✅ Charger le catalogue JSON
fetch("catalogue.json")
  .then(res => res.json())
  .then(data => {
    allAnimesData = data;

    // ✅ On prend UNIQUEMENT les animes qui ont des SAISONS (et pas uniquement des films)
    allSeries = Object.keys(data)
      .filter(name => data[name].seasons && Object.keys(data[name].seasons).length > 0)
      .map(name => ({ name, ...data[name] }));

    filteredSeries = [...allSeries];
    displaySeries();
    setupPagination();
  });

// ✅ Créer une carte Anime Netflix
function createCard(anime) {
  const card = document.createElement("div");
  card.classList.add("anime-card");

  // ✅ Image
  const img = document.createElement("img");
  img.src = anime.thumbnail || anime.main_image || "img/fallback.jpg";

  // ✅ Infos
  const info = document.createElement("div");
  info.classList.add("anime-info");

  // ✅ Titre
  const title = document.createElement("h3");
  title.textContent = anime.name;

  // ✅ Saison
  const seasons = document.createElement("p");
  seasons.classList.add("anime-seasons");
  seasons.textContent = `📺 ${Object.keys(anime.seasons).length} saison(s)`;

  // ✅ Tags (en vert)
  const tags = document.createElement("div");
  tags.classList.add("anime-tags");
  if (anime.tags) {
    anime.tags.forEach(tag => {
      const span = document.createElement("span");
      span.textContent = tag;
      tags.appendChild(span);
    });
  }

  // ✅ Ajout au conteneur
  info.appendChild(title);
  info.appendChild(seasons);
  info.appendChild(tags);

  card.appendChild(img);
  card.appendChild(info);

  // ✅ Clique sur la carte → overlay
  card.addEventListener("click", () => openOverlay(anime));

  return card;
}

// ✅ Afficher les séries sur la page
function displaySeries() {
  console.log(`🎬 AFFICHAGE PAGE ${currentPage}`);
  
  const grid = document.getElementById("series-grid");
  grid.innerHTML = "";

  // ✅ On filtre avant d'afficher
  const start = (currentPage - 1) * perPage;
  const end = start + perPage;

  // 🔍 On garde uniquement les séries qui matchent la langue sélectionnée
  const filteredByLang = filteredSeries.filter(anime => {
    const saisons = anime.seasons || {};
    let hasVF = false;
    let hasVOSTFR = false;

    // 🔎 Check les langues dispo
    Object.values(saisons).forEach(saison => {
      if (typeof saison === "object") {
        const langues = Object.keys(saison);
        if (langues.includes("VF") && saison["VF"].length > 0) hasVF = true;
        if (langues.includes("VOSTFR") && saison["VOSTFR"].length > 0) hasVOSTFR = true;
      }
    });

    // ✅ Si VF coché → inclut VF
    if (filterVF && hasVF) return true;
    // ✅ Si VOSTFR coché → inclut VOSTFR
    if (filterVOSTFR && hasVOSTFR) return true;

    return false;
  });

  // ✅ Pagination appliquée après filtrage langue
  const pageSeries = filteredByLang.slice(start, end);

  pageSeries.forEach((anime, i) => {
    const card = createCard(anime);
    grid.appendChild(card);
    setTimeout(() => card.classList.add("show"), i * 70);
  });

  setupPagination();
}

// ✅ Barre de recherche
document.getElementById("search-bar").addEventListener("input", e => {
  const query = e.target.value.toLowerCase();
  filteredSeries = allSeries.filter(a => a.name.toLowerCase().includes(query));
  currentPage = 1;
  displaySeries();
});

// ✅ Filtres par tags
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tag = btn.dataset.filter; // ✅ CHANGÉ de .tag à .filter

    if (tag === "all") {
      filteredSeries = [...allSeries];
    } else {
      filteredSeries = allSeries.filter(a => a.tags && a.tags.includes(tag));
    }
    currentPage = 1;
    displaySeries();
  });
});

// ✅ Gestion des boutons de langue avec inversion intelligente
document.querySelectorAll(".filter-lang-wrapper .lang-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const vfBtn = document.querySelector('[data-lang="VF"]');
    const vostfrBtn = document.querySelector('[data-lang="VOSTFR"]');

    const isVFActive = vfBtn.classList.contains("active");
    const isVOSTFRActive = vostfrBtn.classList.contains("active");

    const clickedLang = btn.dataset.lang;

    if (clickedLang === "VF") {
      if (isVFActive && !isVOSTFRActive) {
        // Si on tente de désactiver le seul actif → inverser
        vfBtn.classList.remove("active");
        vostfrBtn.classList.add("active");
      } else {
        vfBtn.classList.toggle("active");
      }
    }

    if (clickedLang === "VOSTFR") {
      if (isVOSTFRActive && !isVFActive) {
        // Si on tente de désactiver le seul actif → inverser
        vostfrBtn.classList.remove("active");
        vfBtn.classList.add("active");
      } else {
        vostfrBtn.classList.toggle("active");
      }
    }

    // Mettre à jour les flags globaux
    filterVF = vfBtn.classList.contains("active");
    filterVOSTFR = vostfrBtn.classList.contains("active");

    displaySeries();
  });
});

// ✅ Pagination
function setupPagination() {
  console.log("🔄 setupPagination() appelé");

  const pagination = document.getElementById("pagination");
  pagination.querySelectorAll(".page-btn").forEach(btn => btn.remove());

  const totalPages = Math.ceil(filteredSeries.length / perPage);
  const nextBtn = document.getElementById("next-page");
  const prevBtn = document.getElementById("prev-page");

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages || totalPages === 0;

  const addPageButton = (page) => {
    const btn = document.createElement("button");
    btn.classList.add("page-btn");
    btn.textContent = page;
    if (page === currentPage) btn.classList.add("active");

    btn.addEventListener("click", () => {
      currentPage = page;
      displaySeries();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    pagination.insertBefore(btn, nextBtn);
  };

  if (totalPages <= 6) {
    for (let i = 1; i <= totalPages; i++) {
      addPageButton(i);
    }
  } else {
    addPageButton(1);
    addPageButton(2);

    if (currentPage < totalPages - 2) {
      const dots = document.createElement("span");
      dots.textContent = "…";
      dots.classList.add("dots");
      pagination.insertBefore(dots, nextBtn);
    }

    addPageButton(totalPages - 1);
    addPageButton(totalPages);
  }
}

function waitForElement(selector, timeout = 500) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check() {
      const el = document.querySelector(selector);
      if (el) return resolve(el);
      if (Date.now() - start > timeout) return reject();
      requestAnimationFrame(check);
    })();
  });
}


// ✅ Overlay Anime (corrigé pour nouveau JSON)
function openOverlay(anime) {
  currentAnime = anime;
  const overlay = document.getElementById("anime-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayHero = document.getElementById("overlay-hero");
  const overlaySynopsis = document.getElementById("overlay-synopsis");
  const episodePlayer = document.getElementById("episode-player");
  const seasonList = document.getElementById("season-list");
  const episodesList = document.getElementById("episodes-list");
  const readerSelect = document.getElementById("reader-select");

  const vostfrBtn = document.querySelector('.overlay .lang-btn[data-lang="VOSTFR"]');
  const vfBtn = document.querySelector('.overlay .lang-btn[data-lang="VF"]');

  // RESET
  overlay.style.display = "block";
  overlay.classList.remove("show");
  void overlay.offsetWidth;
  overlay.classList.add("show");

  

  overlayTitle.textContent = anime.name;
  overlayHero.style.backgroundImage = `url(${anime.main_image})`;
  overlaySynopsis.textContent = anime.synopsis || "Pas de synopsis disponible.";
  episodePlayer.src = "";
  readerSelect.innerHTML = "";
  seasonList.innerHTML = "";
  episodesList.innerHTML = "";

  // Vérifie si l’anime a des saisons
  const hasSeasons = anime.seasons && Object.keys(anime.seasons).length > 0;
  if (!hasSeasons) return;

  // Crée les boutons de saisons
  Object.keys(anime.seasons).forEach((saisonNom, index) => {
    const btn = document.createElement("button");
    btn.className = "season-btn";
    btn.textContent = saisonNom;
    if (index === 0) btn.classList.add("active");

    btn.addEventListener("click", () => {
      document.querySelectorAll(".season-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      afficherEpisodes(anime.seasons[saisonNom]);
    });

    seasonList.appendChild(btn);
  });

  // Charge la première saison par défaut
  const firstSeason = Object.keys(anime.seasons)[0];
  afficherEpisodes(anime.seasons[firstSeason]);

  // Fonction d'affichage des épisodes avec langue dynamique
  function afficherEpisodes(saison) {
    episodesList.innerHTML = "";

    const languesDispos = Object.keys(saison);
    if (vostfrBtn) vostfrBtn.style.display = languesDispos.includes("VOSTFR") ? "inline-block" : "none";
    if (vfBtn) vfBtn.style.display = languesDispos.includes("VF") ? "inline-block" : "none";

    if (!vostfrBtn || !vfBtn) {
      console.warn("⚠️ Boutons langue non trouvés dans le DOM !");
    }

    console.log("🌍 Langues disponibles pour cette saison :", languesDispos);
    console.log("🎯 Langue demandée :", currentLang);

    // 🔄 Mise à jour du bouton actif
    document.querySelectorAll(".overlay .lang-btn").forEach(btn => {
      const lang = btn.dataset.lang;
      btn.classList.remove("active");

      // ✅ Si langue valide → active visuellement
      if (lang === currentLang) {
        btn.classList.add("active");
        console.log(`✅ Bouton ${lang} activé`);
      }

      // 🛑 Sinon, on affiche une info de fallback
      if (!languesDispos.includes(currentLang)) {
        console.log("⚠️ Langue courante non dispo. Fallback sur :", languesDispos[0]);
        currentLang = languesDispos[0];
        if (lang === currentLang) btn.classList.add("active");
      }
    });

    // Forcer la langue à une valeur valide si elle n'existe pas
    if (!languesDispos.includes(currentLang)) {
      currentLang = languesDispos[0]; // Fallback sur la première langue dispo
    }

    // 🔁 Appliquer la classe 'active' correctement
    document.querySelectorAll(".overlay .lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });

    const episodes = saison[currentLang] || [];

    if (episodes.length === 0) {
      episodesList.innerHTML = `<p style="color:red;text-align:center;">❌ Aucun épisode dispo en ${currentLang}</p>`;
      return;
    }

    episodes.forEach((ep, idx) => {
      const card = document.createElement("div");
      card.className = "episode-card";
      card.innerHTML = `
        <img class="episode-thumb" src="${ep.thumbnail || anime.main_image}" alt="${ep.titre}">
        <div class="episode-info">
          <h4>${ep.titre}</h4>
          <p>${ep.synopsis || "Clique pour lancer cet épisode."}</p>
        </div>
      `;

      card.addEventListener("click", () => {
        document.querySelectorAll(".episode-card").forEach(c => c.classList.remove("active-episode"));
        card.classList.add("active-episode");

        readerSelect.innerHTML = "";
        if (ep.sources && ep.sources.length > 0) {
          ep.sources.forEach((src, index) => {
            const opt = document.createElement("option");
            opt.value = src;
            opt.textContent = `Lecteur ${index + 1}`;
            readerSelect.appendChild(opt);
          });

          episodePlayer.src = ep.sources[0];
          currentAnimeName = anime.name;
          currentEpisodeTitle = ep.titre;
          saveProgress(anime.name, ep.titre, ep.sources[0], 0);
        }
      });

      episodesList.appendChild(card);
      if (idx === 0) card.click();
    });
  }

  // 🔁 Switch langue
  function switchLanguage(lang) {
    const activeSeason = document.querySelector(".season-btn.active");
    if (!activeSeason) return;

    const saisonName = activeSeason.textContent;
    const saisonData = currentAnime.seasons[saisonName];

    if (!saisonData || !saisonData[lang]) return;

    currentLang = lang;

    // Active visuellement
    document.querySelectorAll(".overlay .lang-btn").forEach(b => b.classList.remove("active"));
    const activeLangBtn = document.querySelector(`.overlay .lang-btn[data-lang="${lang}"]`);
    if (activeLangBtn) activeLangBtn.classList.add("active");

    afficherEpisodes(currentAnime.seasons[saisonName]);
  }

// ✅ Configuration des boutons de langue après affichage overlay
waitForElement('.lang-btn').then(() => {
  const langBtns = document.querySelectorAll('.overlay .lang-btn');
  const vostfrBtn = document.querySelector('.overlay .lang-btn[data-lang="VOSTFR"]');
  const vfBtn = document.querySelector('.overlay .lang-btn[data-lang="VF"]');

  if (!vostfrBtn || !vfBtn) {
    console.warn("❌ Boutons langue non détectés !");
    return;
  }

  // 🔁 Détection langues disponibles
  const saisons = currentAnime.seasons || {};
  const activeSeason = document.querySelector('.season-btn.active');
  const saisonName = activeSeason?.textContent;
  const saisonData = saisons[saisonName];
  const languesDispo = Object.keys(saisonData || {});

  // ✅ Affiche uniquement les langues dispo
  vostfrBtn.style.display = languesDispo.includes("VOSTFR") ? "inline-block" : "none";
  vfBtn.style.display = languesDispo.includes("VF") ? "inline-block" : "none";

  // 🧠 Fallback langue si non dispo
  if (!languesDispo.includes(currentLang)) {
    currentLang = languesDispo[0];
  }

  // ✅ Applique la langue active visuellement
  langBtns.forEach(btn => {
    const btnLang = btn.dataset.lang;
    btn.classList.toggle("active", btnLang === currentLang);

    btn.onclick = () => {
      if (currentLang !== btnLang) {
        console.log("🔁 Changement de langue vers :", btnLang);
        currentLang = btnLang;
        switchLanguage(btnLang);
      }
    };
  });
}).catch(() => {
  console.warn("⏳ Boutons langue non disponibles dans le délai imparti");
});

// Scroll top + verrouillage scroll arrière
  overlay.scrollTop = 0;
  document.body.classList.add("overlay-open");
  window.scrollTo({ top: 0, behavior: "auto" });
}

// ✅ Navigation pagination
document.getElementById("prev-page").addEventListener("click", () => {
  console.log("⬅️ Bouton PRÉCÉDENT cliqué !");
  if (currentPage > 1) {
    currentPage--;
    console.log("📄 Nouvelle page :", currentPage);
    displaySeries();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

document.getElementById("next-page").addEventListener("click", () => {
  console.log("➡️ Bouton SUIVANT cliqué !");
  const totalPages = Math.ceil(filteredSeries.length / perPage);
  console.log("📊 Total pages :", totalPages);
  if (currentPage < totalPages) {
    currentPage++;
    console.log("📄 Nouvelle page :", currentPage);
    displaySeries();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// ✅ Gestion du changement de lecteur
const readerSelect = document.getElementById('reader-select');

if (readerSelect) {
    readerSelect.addEventListener('change', () => {
        const selectedUrl = readerSelect.value;
        const episodePlayer = document.getElementById('episode-player');
        if (selectedUrl) episodePlayer.src = selectedUrl;

        // ✅ ➕ Sauvegarde le nouveau lecteur choisi
        if (currentAnimeName && currentEpisodeTitle) {
            saveProgress(currentAnimeName, currentEpisodeTitle, selectedUrl, 0);
        }
    });
}


// ✅ Gestion flèche scroll uniquement sur la liste des épisodes
const episodesList = document.getElementById('episodes-list');
const scrollIndicator = document.getElementById('scroll-indicator');

// ✅ Fonction pour afficher la flèche au début
function resetScrollIndicator() {
    if (scrollIndicator) {
        scrollIndicator.style.opacity = '1';
        scrollIndicator.style.pointerEvents = 'auto';
    }
}

// ✅ Listener attaché UNIQUEMENT sur la liste des épisodes
if (episodesList && scrollIndicator) {
    episodesList.addEventListener('scroll', () => {
        if (episodesList.scrollTop > 30) {   // ✅ Dès qu’on descend un peu
            scrollIndicator.style.opacity = '0';
            scrollIndicator.style.pointerEvents = 'none';
        } else {
            scrollIndicator.style.opacity = '1';
            scrollIndicator.style.pointerEvents = 'auto';
        }
    });
}

// ✅ Remet la flèche visible à chaque ouverture d’overlay
document.addEventListener("DOMContentLoaded", () => {
    const overlay = document.getElementById('anime-overlay');
    const observer = new MutationObserver(() => {
        if (overlay.classList.contains('show')) {
            resetScrollIndicator();
        }
    });
    observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
});

document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("anime-overlay");
  const closeBtn = document.getElementById("close-overlay");

  if (closeBtn && overlay) {
    closeBtn.addEventListener("click", () => {
      overlay.classList.remove("show");
      overlay.style.display = "none";
      document.body.classList.remove("overlay-open");
    });
  }
});
