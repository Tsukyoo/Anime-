// ✅ Charger les données depuis localStorage
const resumeGrid = document.getElementById('resume-grid');
const favorisGrid = document.getElementById('favoris-grid');

// 🔄 Reprendre (historique de visionnage)
let historique = JSON.parse(localStorage.getItem("watchProgress")) || [];

// ❤️ Favoris
let favoris = JSON.parse(localStorage.getItem("favoris")) || [];

// ✅ Afficher "Reprendre"
function afficherHistorique() {
  resumeGrid.innerHTML = "";
  if (historique.length === 0) {
    resumeGrid.innerHTML = "<p style='color: #aaa;'>Aucun visionnage récent</p>";
    return;
  }

  // ✅ Dans afficherHistorique()
  historique.forEach(item => {
      const card = document.createElement('div');
      card.className = "anime-card";
      card.innerHTML = `
        <img src="${item.image}" alt="${item.anime}">
        <div class="resume-overlay">
          <h4>${item.anime}</h4>
          <p>📺 ${item.episode}</p>
        </div>
      `;

      // 🔗 AU CLICK → on sauvegarde l’info + redirige
      card.addEventListener('click', () => {
          localStorage.setItem("resumeAnime", JSON.stringify(item));
          window.location.href = "series.html"; // ✅ envoie vers la page Série
      });

      resumeGrid.appendChild(card);
  });
}

// ❤️ Afficher Favoris
function afficherFavoris() {
  favorisGrid.innerHTML = "";
  if (favoris.length === 0) {
    favorisGrid.innerHTML = "<p style='color: #aaa;'>Aucun anime en favoris</p>";
    return;
  }

  favoris.forEach(name => {
    const card = document.createElement('div');
    card.className = "anime-card";
    card.innerHTML = `
      <img src="img/${name}.jpg" alt="${name}">
    `;
    card.addEventListener('click', () => {
      alert("Ouvrir " + name);
    });
    favorisGrid.appendChild(card);
  });
}

// 📊 Statistiques
function afficherStats() {
  let totalMinutes = 0;
  let totalEpisodes = 0;
  let totalFilms = 0;

  historique.forEach(item => {
    if (item.type === "film") {
      totalMinutes += 90;   // 🎬 Un film = 1h30
      totalFilms++;
    } else {
      totalMinutes += 20;   // 📺 Un épisode = 20 minutes
      totalEpisodes++;
    }
  });

  // ✅ Conversion minutes → heures + minutes
  let heures = Math.floor(totalMinutes / 60);   // on prend la partie entière
  let minutes = totalMinutes % 60;              // reste des minutes

  // ✅ Mise en forme : "Xh Ymin" ou juste "Ymin" si moins d'1h
  let tempsVisionnage = heures > 0 
      ? `${heures}h ${minutes}min`
      : `${minutes}min`;

  // ✅ Mise à jour des statistiques
  document.getElementById('stat-animes').textContent = historique.length;
  document.getElementById('stat-episodes').textContent = totalEpisodes;
  document.getElementById('stat-heures').textContent = tempsVisionnage;
}



// ✅ Lancement
afficherHistorique();
afficherFavoris();
afficherStats();

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".anime-card").forEach(card => {
        card.classList.add("show");
    });
});

// 🎥 Observer les éléments .fade-up pour les faire apparaître
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show'); // ajoute la classe .show
    }
  });
}, { threshold: 0.2 }); // 20% de l'élément visible suffit

// 🎯 Cible tous les éléments à animer
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));