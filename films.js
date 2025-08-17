let allFilms = [];
let filteredFilms = [];
let currentPage = 1;
let currentAnimeName = null;
let currentEpisodeTitle = null;
const perPage = 35;

// ✅ Charger le catalogue JSON
fetch("catalogue.json")
  .then(res => res.json())
  .then(data => {
    allAnimesData = data;

    // ✅ On prend UNIQUEMENT les animes qui ont des FILMS
    allFilms = Object.keys(data)
      .filter(name => data[name].films && Object.keys(data[name].films).length > 0)
      .map(name => ({ name, ...data[name] }));

    filteredFilms = [...allFilms];
    displayFilms();
    setupPagination();
  });

// ✅ Créer une carte Anime pour un film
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
  // (PAS de info.appendChild(seasons) car pas de compteur film)
  info.appendChild(tags);

  card.appendChild(img);
  card.appendChild(info);

  // ✅ Clique sur la carte → overlay
  card.addEventListener("click", () => openOverlay(anime));

  return card;
}


// ✅ Afficher les films
function displayFilms() {
  const grid = document.getElementById("films-grid");
  grid.innerHTML = "";

  const start = (currentPage - 1) * perPage;
  const end = start + perPage;

  const pageFilms = filteredFilms.slice(start, end);

  pageFilms.forEach((anime, i) => {
    const card = createCard(anime);
    grid.appendChild(card);
    setTimeout(() => card.classList.add("show"), i * 70);
  });

  setupPagination();
}

// ✅ Recherche
document.getElementById("search-bar").addEventListener("input", e => {
  const query = e.target.value.toLowerCase();
  filteredFilms = allFilms.filter(a => a.name.toLowerCase().includes(query));
  currentPage = 1;
  displayFilms();
});

// ✅ Filtres
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tag = btn.dataset.filter;

    if (tag === "all") {
      filteredFilms = [...allFilms];
    } else {
      filteredFilms = allFilms.filter(a => a.tags && a.tags.includes(tag));
    }
    currentPage = 1;
    displayFilms();
  });
});

// ✅ Pagination
function setupPagination() {
  const pagination = document.getElementById("pagination");
  pagination.querySelectorAll(".page-btn").forEach(btn => btn.remove());

  const totalPages = Math.ceil(filteredFilms.length / perPage);

  document.getElementById("prev-page").disabled = currentPage === 1;
  document.getElementById("next-page").disabled = currentPage === totalPages || totalPages === 0;

  const nextBtn = document.getElementById("next-page");

  if (totalPages > 1) {
    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.classList.add("page-btn");
      btn.textContent = i;

      if (i === currentPage) btn.classList.add("active");

      btn.addEventListener("click", () => {
        currentPage = i;
        displayFilms();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      pagination.insertBefore(btn, nextBtn);
    }
  }
}

// ✅ Overlay Film (ignore toutes les saisons)
function openOverlay(anime) {
  const overlay = document.getElementById("anime-overlay");

  overlay.style.display = "block";
  overlay.classList.remove("show");
  void overlay.offsetWidth;
  overlay.classList.add("show");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayHero = document.getElementById("overlay-hero");
  const overlaySynopsis = document.getElementById("overlay-synopsis");
  const episodePlayer = document.getElementById("episode-player");
  const episodesList = document.getElementById("episodes-list");
  const vostfrBtn = document.querySelector('.lang-btn[data-lang="VOSTFR"]');
  const vfBtn = document.querySelector('.lang-btn[data-lang="VF"]');
  const readerSelect = document.getElementById("reader-select");

  overlayTitle.textContent = anime.name;
  overlayHero.style.backgroundImage = `url(${anime.main_image})`;
  overlaySynopsis.textContent = anime.synopsis || "Pas de synopsis disponible.";
  episodePlayer.src = "";
  readerSelect.innerHTML = "";
  episodesList.innerHTML = "";

  // ✅ Vérifie langues disponibles
  const hasVostfr = anime.films["Film [VOSTFR]"];
  const hasVf = anime.films["Film [VF]"];

  vostfrBtn.style.display = hasVostfr ? "inline-block" : "none";
  vfBtn.style.display = hasVf ? "inline-block" : "none";

  let currentLang = hasVostfr ? "VOSTFR" : "VF";

  document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
  document.querySelector(`.lang-btn[data-lang="${currentLang}"]`).classList.add("active");

  function afficherFilm() {
    episodesList.innerHTML = "";

    let currentFilm = anime.films[`Film [${currentLang}]`];

    if (!currentFilm) {
      episodesList.innerHTML = `<p style="color:red;">❌ Film indisponible en ${currentLang}</p>`;
      return;
    }

    currentFilm.episodes.forEach((ep) => {
      const epCard = document.createElement('div');
      epCard.className = 'episode-card';
      epCard.innerHTML = `
          <img class="episode-thumb" src="${anime.main_image}" alt="Film">
          <div class="episode-info">
              <h4>Film (${currentLang})</h4>
              <p>Clique pour lancer le film complet.</p>
          </div>
      `;

      epCard.addEventListener("click", () => {
          document.querySelectorAll(".episode-card").forEach(c => c.classList.remove("active-episode"));
          epCard.classList.add("active-episode");

          readerSelect.innerHTML = "";
          ep.sources.forEach((src, index) => {
              const opt = document.createElement("option");
              opt.value = src;
              opt.textContent = `Lecteur ${index + 1}`;
              readerSelect.appendChild(opt);
          });

          episodePlayer.src = ep.sources[0];

              // ✅ ➕ NOUVEAU : on mémorise l’anime et le film
              currentAnimeName = anime.name;
              currentEpisodeTitle = "Film";

              saveProgress(anime.name, "Film", ep.sources[0], 0);
          });

      episodesList.appendChild(epCard);
      epCard.click();
    });
  }

  afficherFilm();

  // ✅ Gestion du changement de langue avec MAJ visuelle du bouton actif
  vostfrBtn.onclick = () => {
      currentLang = "VOSTFR";
      document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
      vostfrBtn.classList.add("active");
      afficherFilm();
  };

  vfBtn.onclick = () => {
      currentLang = "VF";
      document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
      vfBtn.classList.add("active");
      afficherFilm();
  };

  overlay.classList.add("show");
  document.body.classList.add("overlay-open");
  overlay.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: "auto" });
}

// ✅ Fermer l’overlay
document.getElementById("close-overlay").addEventListener("click", () => {
  const overlay = document.getElementById("anime-overlay");
  overlay.classList.remove("show");
  document.body.classList.remove("overlay-open");
  overlay.style.display = "none";
});

// ✅ Navigation pagination
document.getElementById("prev-page").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    displayFilms();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

document.getElementById("next-page").addEventListener("click", () => {
  const totalPages = Math.ceil(filteredFilms.length / perPage);
  if (currentPage < totalPages) {
    currentPage++;
    displayFilms();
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
