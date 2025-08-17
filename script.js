let allAnimesData = {}; // ✅ Stockage global
let currentAnimeName = null;
let currentEpisodeTitle = null;

fetch("catalogue.json")
  .then(res => res.json())
  .then(data => {
    allAnimesData = data;
    let animes = Object.keys(data);

    const usedAsFirst = new Set();

    function safeCarouselList(list) {
      if (list.length === 0) return list;
      let cleanList = [...list];
      while (usedAsFirst.has(cleanList[0]) && cleanList.length > 1) {
        cleanList.push(cleanList.shift());
      }
      usedAsFirst.add(cleanList[0]);
      return cleanList;
    }

    if (animes.length > 0) {
      const shuffled = shuffleArray([...animes]);
      setHero(data, shuffled[0]);

      // ✅ Carrousels
      // ✅ Carrousels
      populateCarousel("popular-list", data, safeCarouselList(shuffleArray([...animes])));

      // ✅ Ici on prend juste l’ordre du JSON, mais inversé (le dernier ajouté en premier)
      const sortedByNewest = safeCarouselList([...Object.keys(data)].reverse());

      populateCarousel("new-list", data, sortedByNewest);

            populateCarouselByLang("vostfr-list", data, safeCarouselList(shuffleArray([...animes])), "VOSTFR");
            populateCarouselByLang("vf-list", data, safeCarouselList(shuffleArray([...animes])), "VF");

            populateCarouselByLang("vf-list", data, safeCarouselList(shuffleArray([...animes])), "VF");

      // 🎯 === NOUVEAU CAROUSEL “COUP DE CŒUR DU MOMENT” ===
const featuredList = shuffleArray(Object.keys(allAnimesData)).slice(0, 5);

// 👉 Ciblage des conteneurs HTML
const slider = document.getElementById("featured-slider");
const dotsContainer = document.getElementById("slider-dots");

// 👉 Génération des slides & bulles
featuredList.forEach((animeTitle, index) => {
  const anime = allAnimesData[animeTitle];

  // --- Création du slide ---
  const slide = document.createElement("div");
  slide.classList.add("featured-slide");
  slide.innerHTML = `
    <img src="${anime.main_image || 'img/fallback.jpg'}" alt="${animeTitle}">
    <div class="featured-caption">
      <h2>${animeTitle}</h2>
      <p>${anime.synopsis || "Pas de synopsis disponible."}</p>
      <button class="btn-featured-watch" onclick="fillOverlay(allAnimesData['${animeTitle}'], '${animeTitle}')">▶ Regarder</button>
    </div>
  `;
  slider.appendChild(slide);

  // --- Création de la bulle ---
  const dot = document.createElement("div");
  dot.classList.add("slider-dot");
  if (index === 0) dot.classList.add("active");
  dot.addEventListener("click", () => {
    currentSlide = index;
    updateCarousel();
    resetAutoSlide();
  });
  dotsContainer.appendChild(dot);
});

// ✅ Coupe automatiquement le texte trop long dans le carousel
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    document.querySelectorAll(".featured-caption p").forEach(p => {
      if (p.textContent.length > 250) {   // ✅ 250 caractères max
        p.textContent = p.textContent.substring(0, 250) + "…";
      }
    });
  }, 100); // petit délai pour que le DOM charge bien
});

// 👉 Variables pour le slide
let currentSlide = 0;
const totalSlides = featuredList.length;

// 👉 Fonction de mise à jour du slide
function updateCarousel() {
  slider.style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll(".slider-dot").forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentSlide);
  });
}

// 👉 Auto-slide toutes les 5 sec
let autoSlide = setInterval(() => {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
}, 12000);

// 👉 Reset auto-slide quand on clique sur une bulle
function resetAutoSlide() {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateCarousel();
  }, 12000);
}


    } else {
      setHero({}, null);
    }

    // ✅ SEULEMENT ICI : on attache les 2 boutons
    const btnWatch = document.querySelector(".btn-watch");
    const featuredBtn = document.querySelector(".btn-featured-watch");

    function openCurrentAnimeOverlay(title) {
      if (title && allAnimesData[title]) {
        fillOverlay(allAnimesData[title], title);
      } else {
        alert("Aucun anime sélectionné.");
      }
    }

    // 🎬 Bouton HERO
    if (btnWatch) {
      btnWatch.addEventListener("click", () => {
        const animeTitle = document.getElementById("hero-title").textContent;
        openCurrentAnimeOverlay(animeTitle);
      });
    }

    // 🎬 Bouton COUP DE CŒUR
    if (featuredBtn) {
      featuredBtn.addEventListener("click", () => {
        const animeTitle = document.getElementById("featured-title").textContent;
        openCurrentAnimeOverlay(animeTitle);
      });
    }
  });

// === UTILS ===
function shuffleArray(arr) {
  let i = arr.length, j;
  while (i) {
    j = Math.floor(Math.random() * i--);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// === HERO ===
function setHero(data, animeName) {
  const hero = document.querySelector(".hero");

  if (!animeName || !data[animeName]) {
    document.getElementById("hero-title").textContent = "Aucun anime trouvé";
    document.getElementById("hero-synopsis").textContent = "Le catalogue est vide ou indisponible pour le moment.";
    hero.style.background = "#000";
    return;
  }

  hero.style.background = `url('${data[animeName].main_image}') no-repeat center center/cover`;
  document.getElementById("hero-title").textContent = animeName;
  document.getElementById("hero-synopsis").textContent = data[animeName].synopsis;
}

// === HOVER POPUP GLOBAL ===
const hoverPopup = document.getElementById("hover-popup");
const hoverContent = document.getElementById("hover-popup-content");
const hoverImg = document.getElementById("hover-img");
const hoverTitle = document.getElementById("hover-title");
const hoverSynopsis = document.getElementById("hover-synopsis");

let showTimeout;
let hideTimeout;

function attachHoverPopup(card, anime, name) {
  card.addEventListener("mouseenter", () => {
    clearTimeout(hideTimeout);
    showTimeout = setTimeout(() => {
      hoverImg.src = anime.main_image;
      hoverTitle.textContent = name;
      hoverSynopsis.textContent = anime.synopsis.length > 150
        ? anime.synopsis.substring(0, 150) + "..."
        : anime.synopsis;

      const rect = card.getBoundingClientRect();
      hoverContent.style.transform = `translate3d(${rect.left + rect.width / 2 - 130}px, ${rect.top - 140}px, 0) scale(1)`;
      hoverContent.classList.add("active");
    }, 600);
  });

  // ✅ Quand on sort de la carte → on lance un timer avant de fermer
  card.addEventListener("mouseleave", () => {
    clearTimeout(showTimeout);
    hideTimeout = setTimeout(() => {
      // ❗ On ferme seulement si la souris n’est PAS sur la popup
      if (!hoverContent.matches(":hover")) {
        hoverContent.classList.remove("active");
      }
    }, 200);
  });

  // ✅ Quand on sort de la popup → on ferme (si on n’est plus sur la carte)
  hoverContent.addEventListener("mouseleave", () => {
    hoverContent.classList.remove("active");
  });

  // ✅ Scroll ferme toujours la popup
  window.addEventListener("scroll", () => {
    hoverContent.classList.remove("active");
  });

  // ✅ Clic sur la popup ferme & laisse passer le clic
  hoverContent.addEventListener("mousedown", (e) => {
    hoverContent.classList.remove("active");
    clearTimeout(showTimeout);
    clearTimeout(hideTimeout);

    e.stopPropagation(); // ✅ tu peux le laisser

    setTimeout(() => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (el && el.closest(".anime-card")) {
        const card = el.closest(".anime-card");
        const animeName = card.dataset.name;
        fillOverlay(allAnimesData[animeName], animeName); // 🔥 OUVRE DIRECT L’OVERLAY
      }
    }, 50);
});
}

// === CRÉER UNE CARTE ===
function createAnimeCard(name, anime) {
  const card = document.createElement("div");
  card.classList.add("anime-card");
  card.dataset.name = name;

  const img = document.createElement("img");
  img.src = anime.thumbnail || anime.main_image || "img/fallback.jpg";

  const title = document.createElement("div");
  title.classList.add("anime-title");
  title.textContent = name;

  card.appendChild(img);
  card.appendChild(title);

  // ✅ Hover
  attachHoverPopup(card, anime, name);

  // ✅ 🔥 CLIC DIRECT SUR LA CARTE
  card.addEventListener("click", () => {
    hoverContent.classList.remove("active");  // ferme le hover si ouvert
    fillOverlay(anime, name);                 // OUVRE DIRECT L’OVERLAY
  });

  return card;
}

// === CARROUSELS ===
function populateCarousel(id, data, animes) {
  const container = document.getElementById(id);
  animes.slice(0, 25).forEach(name => container.appendChild(createAnimeCard(name, data[name])));
}

function populateCarouselByLang(id, data, animes, lang) {
  const container = document.getElementById(id);
  let count = 0;

  for (let name of animes) {
    if (count >= 25) break;

    const anime = data[name];
    let hasLang = false;

    // ✅ Vérifie dans toutes les saisons si la langue existe
    if (anime.seasons) {
      for (const saison in anime.seasons) {
        if (anime.seasons[saison][lang] && anime.seasons[saison][lang].length > 0) {
          hasLang = true;
          break;
        }
      }
    }

    // ✅ Vérifie aussi les films (Film [VOSTFR] ou Film [VF])
    if (!hasLang && anime.films) {
      for (const film in anime.films) {
        if (film.includes(lang) && anime.films[film].episodes.length > 0) {
          hasLang = true;
          break;
        }
      }
    }

    if (hasLang) {
      container.appendChild(createAnimeCard(name, anime));
      count++;
    }
  }
}

// === 🔍 SUGGESTIONS INSTANTANÉES (en dehors du performSearch) ===
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("main-search");
  const suggestionsBox = document.getElementById("search-suggestions");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    suggestionsBox.innerHTML = "";

    if (!query) {
      suggestionsBox.style.display = "none";
      return;
    }

    // 🔎 Filtrer max 5 suggestions
    const results = Object.keys(allAnimesData)
      .filter(name => name.toLowerCase().includes(query))
      .slice(0, 5);

    if (results.length === 0) {
      suggestionsBox.style.display = "none";
      return;
    }

    // ✅ Afficher le conteneur
    suggestionsBox.style.display = "flex";

    results.forEach(name => {
      const anime = allAnimesData[name];
      const card = document.createElement("div");
      card.classList.add("search-suggestion-card");
      card.innerHTML = `
        <img src="${anime.thumbnail || anime.main_image}" alt="${name}">
        <span class="search-suggestion-title">${name}</span>
      `;

      // ✅ Clique → ouvre l’overlay et masque les suggestions
      card.addEventListener("click", () => {
        suggestionsBox.style.display = "none";
        searchInput.value = "";
        fillOverlay(anime, name);
      });

      suggestionsBox.appendChild(card);
    });
  });

  // ✅ Masquer suggestions si clic en dehors
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".main-hero-search") && !e.target.closest("#search-suggestions")) {
      suggestionsBox.style.display = "none";
    }
  });
});

// === OVERLAY ===
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('anime-overlay');
  const closeOverlay = document.getElementById('close-overlay');
  if (closeOverlay) {
    closeOverlay.addEventListener('click', () => {
      overlay.classList.remove('show');
      document.body.style.overflow = 'auto';
      const player = document.getElementById('episode-player');
      if (player) player.src = '';
    });
}
  const readerSelect = document.getElementById('reader-select');

  // ✅ Met à jour la vidéo si on change de lecteur ET on sauvegarde le choix
  readerSelect.addEventListener('change', () => {
    const selectedUrl = readerSelect.value;
    const player = document.getElementById('episode-player');
    if (selectedUrl) player.src = selectedUrl;

    // ✅ ➕ Sauvegarde direct le lecteur choisi
    if (currentAnimeName && currentEpisodeTitle) {
        saveProgress(currentAnimeName, currentEpisodeTitle, selectedUrl, 0);
    }
});

  // === Fonction principale Overlay ===
window.fillOverlay = function(anime, name) {
    console.log("📂 Ouverture overlay pour :", name);

    const overlay = document.getElementById('anime-overlay');
     // ✅ Toujours forcer l’affichage avant d’animer
    overlay.style.display = "flex"; 
    overlay.classList.remove("show"); 
    void overlay.offsetWidth; // ⚡ hack reflow pour rejouer l'anim
    const overlayTitle = document.getElementById('overlay-title');
    const overlayHero = document.getElementById('overlay-hero');
    const overlaySynopsis = document.getElementById('overlay-synopsis');
    const episodePlayer = document.getElementById('episode-player');
    const seasonList = document.getElementById('season-list');
    const episodesList = document.getElementById('episodes-list');
    const vostfrBtn = document.querySelector('.lang-btn[data-lang="VOSTFR"]');
    const vfBtn = document.querySelector('.lang-btn[data-lang="VF"]');
    const readerSelect = document.getElementById('reader-select');

    // === Reset ===
    overlayTitle.textContent = name;
    overlayHero.style.backgroundImage = `url(${anime.main_image})`;
    overlaySynopsis.textContent = anime.synopsis || "Pas de synopsis disponible.";
    episodePlayer.src = '';
    readerSelect.innerHTML = '';
    seasonList.innerHTML = '';
    episodesList.innerHTML = '';

    const hasFilm = anime.films && Object.keys(anime.films).length > 0;
    const hasSeasons = anime.seasons && Object.keys(anime.seasons).length > 0;

    // ✅ Vérifie les langues dispo
    const hasVostfr =
      (hasSeasons && Object.values(anime.seasons).some(s => s["VOSTFR"] && s["VOSTFR"].length > 0)) ||
      (hasFilm && anime.films["Film [VOSTFR]"]?.episodes?.length > 0);

    const hasVf =
      (hasSeasons && Object.values(anime.seasons).some(s => s["VF"] && s["VF"].length > 0)) ||
      (hasFilm && anime.films["Film [VF]"]?.episodes?.length > 0);

    // ✅ Affiche ou masque les boutons de langue
    vostfrBtn.style.display = hasVostfr ? "inline-block" : "none";
    vfBtn.style.display = hasVf ? "inline-block" : "none";

    // ✅ Définir langue par défaut
    let currentLang = hasVostfr ? "VOSTFR" : "VF";

    // ✅ Met visuellement actif le bon bouton
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.lang-btn[data-lang="${currentLang}"]`).classList.add('active');

    function updateLangButtons(languesDispos) {
    // 🔄 Affiche/masque les boutons
    vostfrBtn.style.display = languesDispos.includes("VOSTFR") ? "inline-block" : "none";
    vfBtn.style.display = languesDispos.includes("VF") ? "inline-block" : "none";

    // 🏷️ Ajuste la langue courante
    if (!languesDispos.includes(currentLang)) {
        currentLang = languesDispos[0]; // prend la première dispo
    }

    // 🎨 Active visuellement le bon bouton
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    if (languesDispos.includes(currentLang)) {
        document.querySelector(`.lang-btn[data-lang="${currentLang}"]`).classList.add('active');
    }
}
    
    // === Fonction pour afficher les épisodes d’une saison
    function afficherEpisodes(saison) {
      episodesList.innerHTML = '';

      // 🔍 Cherche les langues dispos pour CETTE SAISON
      const languesDispos = Object.keys(saison);
      updateLangButtons(languesDispos);

      // ⚠️ Si la langue courante n’existe pas, on prend la première langue dispo
      if (!languesDispos.includes(currentLang)) {
        currentLang = languesDispos[0];
      }

      // ✅ Charge les épisodes pour la langue courante
      if (!saison[currentLang] || saison[currentLang].length === 0) {
        episodesList.innerHTML = `<p style="color:red;">❌ Aucun épisode dispo en ${currentLang} pour cette saison</p>`;
        return;
      }

      saison[currentLang].forEach((ep, idx) => {
        const card = document.createElement('div');
        card.className = 'episode-card';

        card.innerHTML = `
          <img class="episode-thumb" src="${ep.thumbnail || anime.main_image}" alt="${ep.titre}">
          <div class="episode-info">
              <h4>${ep.titre}</h4>
              <p>${ep.synopsis || 'Clique pour lancer cet épisode.'}</p>
          </div>
        `;

        card.addEventListener('click', () => {
          document.querySelectorAll('.episode-card').forEach(c => c.classList.remove('active-episode'));
          card.classList.add('active-episode');

          readerSelect.innerHTML = '';
          if (ep.sources && ep.sources.length > 0) {
            ep.sources.forEach((src, index) => {
              const opt = document.createElement('option');
              opt.value = src;
              opt.textContent = `Lecteur ${index + 1}`;
              readerSelect.appendChild(opt);
            });
            episodePlayer.src = ep.sources[0];

            currentAnimeName = name;
            currentEpisodeTitle = ep.titre;

            saveProgress(name, ep.titre, ep.sources[0], 0);
          }
        });

        episodesList.appendChild(card);
        if (idx === 0) card.click();
      });
    }

    // === Fonction pour afficher un film
    function afficherFilm() {
        episodesList.innerHTML = '';

        // ✅ Vérifie les langues dispo pour LE FILM
        const filmLangues = [];
        if (anime.films["Film [VF]"]) filmLangues.push("VF");
        if (anime.films["Film [VOSTFR]"]) filmLangues.push("VOSTFR");

        updateLangButtons(filmLangues);

        let currentFilm = anime.films[`Film [${currentLang}]`];

        if (!currentFilm) {
            episodesList.innerHTML = `<p style="color:red;">❌ Film indisponible en ${currentLang}</p>`;
            return;
        }

        const epCard = document.createElement('div');
        epCard.className = 'episode-card';
        epCard.innerHTML = `
            <img class="episode-thumb" src="${anime.main_image}" alt="Film">
            <div class="episode-info">
                <h4>Film (${currentLang})</h4>
                <p>Clique pour lancer le film complet.</p>
            </div>
        `;

        epCard.addEventListener('click', () => {
            document.querySelectorAll('.episode-card').forEach(c => c.classList.remove('active-episode'));
            epCard.classList.add('active-episode');
    
            readerSelect.innerHTML = '';
            currentFilm.episodes[0].sources.forEach((src, index) => {
                const opt = document.createElement('option');
                opt.value = src;
                opt.textContent = `Lecteur ${index + 1}`;
                readerSelect.appendChild(opt);
            });
    
            episodePlayer.src = currentFilm.episodes[0].sources[0];
        });
    
        episodesList.appendChild(epCard);
        epCard.click();
    }

    // ✅ Création des saisons (si présentes)
    if (hasSeasons) {
        Object.keys(anime.seasons).forEach((saisonNom, saisonIndex) => {
            const btn = document.createElement('button');
            btn.className = 'season-btn';
            btn.textContent = saisonNom;
            if (saisonIndex === 0) btn.classList.add('active');

            btn.addEventListener('click', () => {
                document.querySelectorAll('.season-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                afficherEpisodes(anime.seasons[saisonNom]);
            });

            seasonList.appendChild(btn);
        });

        // ✅ Ajoute un bouton film si dispo
        if (hasFilm) {
            const filmBtn = document.createElement('button');
            filmBtn.className = 'season-btn';
            filmBtn.textContent = "Film";

            filmBtn.addEventListener('click', () => {
                document.querySelectorAll('.season-btn').forEach(b => b.classList.remove('active'));
                filmBtn.classList.add('active');
                afficherFilm();
            });

            seasonList.appendChild(filmBtn);
        }

        // ✅ Charge la première saison par défaut
        const firstSeasonName = Object.keys(anime.seasons)[0];
        afficherEpisodes(anime.seasons[firstSeasonName]);

    } else if (hasFilm) {
        afficherFilm();
    }

    // ✅ Gestion des boutons de langue
    vostfrBtn.onclick = () => switchLanguage("VOSTFR");
    vfBtn.onclick = () => switchLanguage("VF");

    function switchLanguage(lang) {
        if ((lang === "VOSTFR" && !hasVostfr) || (lang === "VF" && !hasVf)) return;

        currentLang = lang;
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.lang-btn[data-lang="${lang}"]`).classList.add('active');

        // ✅ Recharge soit la saison active, soit le film
        const activeSeason = document.querySelector('.season-btn.active');
        if (activeSeason) {
            if (activeSeason.textContent === "Film") {
                afficherFilm();
            } else {
                afficherEpisodes(anime.seasons[activeSeason.textContent]);
            }
        } else if (hasFilm) {
            afficherFilm();
        }
    }

    // ✅ Affiche l’overlay
    overlay.classList.add('show');

    // ✅ Bloque le scroll arrière-plan
    document.body.classList.add('overlay-open');

    // ✅ Force l’overlay et la page à remonter TOUT EN HAUT
    overlay.scrollTop = 0;
    document.querySelector('.anime-overlay').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
    
    };


  // === FERMER LA FICHE NETFLIX ===
  closeOverlay.addEventListener('click', () => {
    overlay.classList.remove('show');
    document.body.style.overflow = 'auto';
    const player = document.getElementById('episode-player');
    if (player) player.src = '';
  });
});

  // 👇 Flèche de scroll disparaît si on scrolle
  const episodesList = document.getElementById('episodes-list');
  const scrollIndicator = document.getElementById('scroll-indicator');

  episodesList.addEventListener('scroll', () => {
    if (episodesList.scrollTop > 20) {
      scrollIndicator.style.display = 'none';
    } else {
      scrollIndicator.style.display = 'block';
    }
  });

  document.querySelector('.scroll-indicator').addEventListener('click', () => {
    document.querySelector('#episodes-list').scrollIntoView({ behavior: 'smooth' });
});

// === 🔍 RECHERCHE ANIME AVEC OVERLAY (Netflix Style) ===
window.addEventListener("DOMContentLoaded", () => {
  console.log("✅ Recherche overlay activée");

  const searchInput = document.querySelector(".main-hero-search input");
  const searchBtn = document.querySelector(".main-hero-search button");
  const overlay = document.getElementById("search-overlay");
  const overlayInput = document.getElementById("overlay-search-input");
  const overlayClose = document.getElementById("search-close-btn");
  const resultsGrid = document.getElementById("search-results-grid");

  // ✅ DEBUG → on force la grille à avoir une taille visible
  resultsGrid.style.minHeight = "400px";

  // ✅ Ouvrir l’overlay
  function openSearchOverlay(query) {
    overlay.classList.add("show");
    document.body.classList.add("search-open"); // 🚀 empêche le scroll de l’arrière-plan
    overlayInput.value = query || "";
    overlayInput.focus();
    if (query) performSearch(query);
  }

  function closeSearchOverlay() {
    overlay.classList.remove("show");
    document.body.classList.remove("search-open"); // ✅ on réactive le scroll normal
    resultsGrid.innerHTML = "";
  }

  // ✅ Lancer la recherche
  function performSearch(query) {
    query = query.trim().toLowerCase();
    resultsGrid.innerHTML = "";

    if (!query) return;

    console.log("🔎 Recherche overlay pour :", query);

    const results = Object.keys(allAnimesData).filter(name =>
      name.toLowerCase().includes(query)

    );

    if (results.length === 0) {
      resultsGrid.innerHTML = `
        <div style="
          grid-column: 1 / -1;
          color:white;
          text-align:center;
          font-size:20px;
          margin-top:40px;
        ">
          Aucun anime trouvé 😢<br><small>Essaye un autre mot-clé</small>
        </div>`;
      return;
    }

    results.forEach(name => {
      const card = createAnimeCard(name, {
        ...allAnimesData[name],
        thumbnail: allAnimesData[name].thumbnail || allAnimesData[name].main_image || "img/fallback.jpg"
      });

      // === 🔍 Suggestions instantanées ===
const searchInput = document.getElementById("main-search");
const suggestionsBox = document.getElementById("search-suggestions");

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  suggestionsBox.innerHTML = "";

  if (!query) {
    suggestionsBox.style.display = "none";
    return;
  }

  // 🔎 Filtre max 5 suggestions
  const results = Object.keys(allAnimesData)
    .filter(name => name.toLowerCase().includes(query))
    .slice(0, 5);

  if (results.length === 0) {
    suggestionsBox.style.display = "none";
    return;
  }

  // ✅ Affiche le conteneur
  suggestionsBox.style.display = "flex";

  results.forEach(name => {
    const anime = allAnimesData[name];
    const card = document.createElement("div");
    card.classList.add("search-suggestion-card");
    card.innerHTML = `
      <img src="${anime.thumbnail || anime.main_image}" alt="${name}">
      <span class="search-suggestion-title">${name}</span>
    `;

    // ✅ Clique → ouvre l’overlay et masque les suggestions
    card.addEventListener("click", () => {
      suggestionsBox.style.display = "none";
      searchInput.value = "";
      fillOverlay(anime, name);
    });

    suggestionsBox.appendChild(card);
  });
});

// ✅ Masquer suggestions si clic en dehors
document.addEventListener("click", (e) => {
  if (!e.target.closest(".main-hero-search") && !e.target.closest("#search-suggestions")) {
    suggestionsBox.style.display = "none";
  }
});


      /** ✅ 🔥 AJOUT ICI → les cartes apparaissent instantanément */
      card.classList.add("show");

      resultsGrid.appendChild(card);
    });
}

  // 🎬 Bouton “Rechercher”
  searchBtn.addEventListener("click", () => openSearchOverlay(searchInput.value));

  // 🎬 Appui sur Entrée dans le champ principal
  searchInput.addEventListener("keypress", e => {
    if (e.key === "Enter") openSearchOverlay(searchInput.value);
  });

  // 🎬 Recherche live dans l’overlay
  overlayInput.addEventListener("keyup", e => performSearch(overlayInput.value));

  // 🎬 Fermer l’overlay
  overlayClose.addEventListener("click", closeSearchOverlay);
});

// === HERO ANIME ALÉATOIRE ANIMATION SCROLL ===
document.addEventListener("scroll", () => {
  const heroContent = document.querySelector(".hero-content");
  if (!heroContent) return;

  const rect = heroContent.getBoundingClientRect();
  const triggerPoint = window.innerHeight * 0.8;

  if (rect.top < triggerPoint) {
    heroContent.classList.add("visible");
  }
});

document.addEventListener("scroll", () => {
  const mainHeroContent = document.querySelector(".main-hero-content");
  if (!mainHeroContent) return;

  const rect = mainHeroContent.getBoundingClientRect();
  const triggerPoint = window.innerHeight * 0.8;

  if (rect.top < triggerPoint) {
    mainHeroContent.classList.add("visible");
  }
});

document.addEventListener("scroll", () => {
  const featuredText = document.querySelector(".featured-text");
  if (!featuredText) return;

  const rect = featuredText.getBoundingClientRect();
  const triggerPoint = window.innerHeight * 0.85; // ⚡ déclenche un peu avant que ça arrive en plein écran

  if (rect.top < triggerPoint) {
    featuredText.classList.add("visible");
  }
});

document.addEventListener("scroll", () => {
  // On sélectionne toutes les cartes
  const cards = document.querySelectorAll(".anime-card");
  const triggerPoint = window.innerHeight * 1.05; // déclenche quand 90% est dans l’écran

  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();

    if (rect.top < triggerPoint) {
      // petit décalage dans le temps pour effet cascade
      setTimeout(() => {
        card.classList.add("show");
      }, index * 60); // 60ms entre chaque carte
    }
  });
});

function animateCarousels() {
  document.querySelectorAll('.carousel').forEach((carousel, index) => {
    const rect = carousel.getBoundingClientRect();
    const triggerPoint = window.innerHeight * 0.85; // déclenche l'animation quand 85% du viewport atteint la section

    if (rect.top < triggerPoint && !carousel.classList.contains('show-cards')) {
      // ✅ petit délai pour effet cascade entre chaque section
      setTimeout(() => {
        carousel.classList.add('show-cards');
      }, index * 150);
    }
  });
}

// === 🎯 ANIMATION AU SCROLL POUR LA SECTION CATALOGUE ===
function animateCatalogueSection() {
  const titre = document.querySelector(".catalogue-title");
  const sousTitre = document.querySelector(".catalogue-subtitle");
  const cartes = document.querySelectorAll(".catalogue-card");

  // ✅ Déclenche l'animation quand la section arrive à 85% du viewport
  const triggerPoint = window.innerHeight * 0.85;

  if (titre) {
    const rectTitre = titre.getBoundingClientRect();
    if (rectTitre.top < triggerPoint) titre.classList.add("show");
  }

  if (sousTitre) {
    const rectSousTitre = sousTitre.getBoundingClientRect();
    if (rectSousTitre.top < triggerPoint) sousTitre.classList.add("show");
  }

  cartes.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    if (rect.top < triggerPoint) {
      setTimeout(() => {
        card.classList.add("show");
      }, index * 150); // effet cascade
    }
  });
}

// ✅ Lancer au scroll et au chargement
document.addEventListener("scroll", animateCatalogueSection);
document.addEventListener("DOMContentLoaded", animateCatalogueSection);


// ✅ Lancer dès le chargement et sur chaque scroll
document.addEventListener("DOMContentLoaded", animateCarousels);
document.addEventListener("scroll", animateCarousels);

// 👉 Shuffle rapide d'un tableau (pour choisir 5 animes au hasard)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// 👉 Quand les animes sont chargés
document.addEventListener("DOMContentLoaded", () => {
    if (typeof allAnimesData === "undefined") return;

    // 🔥 Sélectionne 5 animes au hasard
    const featuredList = shuffleArray(Object.keys(allAnimesData)).slice(0, 5);
    let featuredIndex = 0;

    // 🎬 Récupère les éléments HTML
    const featuredImg = document.getElementById("featured-img");
    const featuredTitle = document.getElementById("featured-title");
    const featuredSynopsis = document.getElementById("featured-synopsis");
    const featuredBtn = document.querySelector(".btn-featured-watch");
    console.log("DEBUG featuredContent:", document.querySelector(".featured-content"));
    const featuredContent = document.querySelector(".featured-content");
    if (!featuredContent) {
      console.warn("⚠️ featuredContent introuvable – on stoppe updateFeaturedAnime");
       return;  // ⛔ ça évite le crash
    }

    function updateFeaturedAnime() {
        // 🔥 Lance l’effet fade-out
        featuredContent.querySelector(".featured-image").classList.add("fade-out");
        featuredContent.querySelector(".featured-text").classList.add("fade-out");

        featuredContent.querySelector(".featured-image").classList.remove("fade-out");
        featuredContent.querySelector(".featured-text").classList.remove("fade-out");

        featuredContent.querySelector(".featured-image").classList.add("fade-in");
        featuredContent.querySelector(".featured-text").classList.add("fade-in");

        setTimeout(() => {
            featuredContent.querySelector(".featured-image").classList.remove("fade-in");
            featuredContent.querySelector(".featured-text").classList.remove("fade-in");
        }, 600);
            }

    // ✅ Premier affichage direct
    updateFeaturedAnime();

    // 🔁 Change toutes les 10 secondes
    setInterval(updateFeaturedAnime, 10000);

// === 🎯 ANIMATION AU SCROLL POUR LE CAROUSEL ===
function animateFeaturedSlides() {
  document.querySelectorAll(".featured-slide").forEach(slide => {
    const rect = slide.getBoundingClientRect();
    const triggerPoint = window.innerHeight * 0.8; // déclenche à 80% de la hauteur de l’écran

    if (rect.top < triggerPoint) {
      slide.classList.add("show");
    }
  });
}


// ✅ Lancer à chaque scroll et au chargement
document.addEventListener("scroll", animateFeaturedSlides);
document.addEventListener("DOMContentLoaded", animateFeaturedSlides);

// === 🎯 ANIMATION DES SLIDES AU SCROLL ===
function animateFeaturedSlides() {
  document.querySelectorAll(".featured-slide").forEach(slide => {
    const rect = slide.getBoundingClientRect();
    const triggerPoint = window.innerHeight * 0.85; // déclenche à 85% de l’écran

    // ✅ Ajoute la classe seulement si la slide entre dans le viewport
    if (rect.top < triggerPoint && !slide.classList.contains("show")) {
      slide.classList.add("show");
    }
  });
}

// ✅ On vérifie au scroll et au chargement
document.addEventListener("scroll", animateFeaturedSlides);
window.addEventListener("load", animateFeaturedSlides);
 
document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.getElementById("mobile-menu");

  if (!hamburger) {
    console.log("❌ Aucun bouton hamburger trouvé !");
    return;
  }
  if (!mobileMenu) {
    console.log("❌ Aucun menu mobile trouvé !");
    return;
  }

  console.log("✅ Hamburger script chargé");

  hamburger.addEventListener("click", () => {
    console.log("🍔 Hamburger cliqué !");
    console.log("➡️ État actuel :", mobileMenu.style.display);

    // ✅ Toggle menu
    if (mobileMenu.style.display === "flex") {
      mobileMenu.style.display = "none";
      console.log("❌ Menu mobile fermé");
    } else {
      mobileMenu.style.display = "flex";
      console.log("✅ Menu mobile ouvert");
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.querySelector(".hamburger");
  console.log("✅ Hamburger trouvé :", hamburger);

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      console.log("🍔 Clic détecté sur le hamburger !");
      alert("Hamburger cliqué !");
    });
  }
});

document.addEventListener("click", (e) => {
    const card = e.target.closest(".anime-card");
    if (!card) return;

    const name = card.dataset.name;
    if (name && allAnimesData[name]) {
        fillOverlay(allAnimesData[name], name);
    }
});

// ✅ Sauvegarder la progression dans localStorage
function saveProgress(animeName, episodeTitle, episodeUrl, timestamp = 0) {
    let progress = JSON.parse(localStorage.getItem("watchProgress")) || [];

    // 🔥 On récupère l’image de l’anime
    let image = "";
    if (allAnimesData[animeName]) {
        image = allAnimesData[animeName].thumbnail || allAnimesData[animeName].main_image || "img/fallback.jpg";
    }

    // 🔄 Vérifie si l’anime existe déjà
    const existingIndex = progress.findIndex(item => item.anime === animeName);

    if (existingIndex >= 0) {
        progress[existingIndex] = { 
            anime: animeName, 
            episode: episodeTitle, 
            url: episodeUrl, 
            image: image,   // ✅ ➕ ON STOCKE L’IMAGE
            time: timestamp, 
            date: Date.now() 
        };
    } else {
        progress.push({ 
            anime: animeName, 
            episode: episodeTitle, 
            url: episodeUrl, 
            image: image,   // ✅ ➕ ON STOCKE L’IMAGE
            time: timestamp, 
            date: Date.now() 
        });
    }

    localStorage.setItem("watchProgress", JSON.stringify(progress));
}


// ✅ Sauvegarde aussi quand on ferme l’overlay
document.getElementById("close-overlay").addEventListener("click", () => {
    const player = document.getElementById("episode-player");
    if (player && player.src) {
        saveProgress(currentAnimeName, currentEpisodeTitle, player.src, 0);
    }
});

// ✅ Lire la progression
function getProgress() {
    return JSON.parse(localStorage.getItem("watchProgress")) || [];
}

});