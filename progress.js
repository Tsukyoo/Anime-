function saveProgress(animeName, episodeTitle, episodeUrl, timestamp = 0, type = "episode") {
    let progress = JSON.parse(localStorage.getItem("watchProgress")) || [];

    // ✅ récupère l’image de l’anime depuis allAnimesData
    let image = "";
    if (allAnimesData[animeName]) {
        image = allAnimesData[animeName].thumbnail || allAnimesData[animeName].main_image || "img/fallback.jpg";
    }

    // ✅ Cherche si l'anime existe déjà dans l'historique
    const existingIndex = progress.findIndex(item => item.anime === animeName);

    const newEntry = { 
        anime: animeName, 
        episode: episodeTitle, 
        url: episodeUrl, 
        image: image,
        type: type,        // ✅ AJOUT (episode ou film)
        time: timestamp, 
        date: Date.now() 
    };

    if (existingIndex >= 0) {
        progress[existingIndex] = newEntry;
    } else {
        progress.push(newEntry);
    }

    localStorage.setItem("watchProgress", JSON.stringify(progress));
}