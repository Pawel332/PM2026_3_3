(function () {
  const randomGifBtn = document.getElementById("randomGifBtn");
  const tagInput = document.getElementById("tagInput");
  const searchGifBtn = document.getElementById("searchGifBtn");
  const searchInput = document.getElementById("searchInput");
  const answer = document.getElementById("answer");
  const pops = document.getElementById("pop");

  const apiKey = typeof getGiphyApiKey === "function" ? getGiphyApiKey() : "";

  randomGifBtn.addEventListener("click", function () {
    if (!apiKey || apiKey === "TUTAJ_WKLEJ_SWOJ_KLUCZ_GIPHY") {
      answer.innerHTML =
        "<p style='color: red;'>Błąd: Uzupełnij swój klucz API GIPHY w pliku env.js!</p>";
      return;
    }

    const tag = tagInput.value.trim();
    const params = new URLSearchParams({
      api_key: apiKey,
      tag: tag,
      rating: "g",
    });

    pops.style.display = "flex";
    answer.innerHTML = "";

    fetch(`https://api.giphy.com/v1/gifs/random?${params.toString()}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Błąd HTTP: ${response.status} (${response.statusText})`,
          );
        }
        return response.json();
      })
      .then((result) => {
        const gifData = result.data;

        if (!gifData || !gifData.images) {
          answer.innerHTML = "<p>Nie udało się pobrać losowego GIF-a.</p>";
          return;
        }

        const gifUrl = gifData.images.original.url;
        const title = gifData.title || "Losowy GIF";

        answer.innerHTML = `
          <div>
            <h3>${title}</h3>
            <img src="${gifUrl}" alt="${title}" style="max-width: 100%; border: 1px solid #ccc; border-radius: 6px;" />
          </div>
        `;
      })
      .catch((error) => {
        console.error("Wystąpił błąd GIPHY (/random):", error);
        answer.innerHTML = `<p style="color: red;">Wystąpił błąd podczas pobierania danych: ${error.message}</p>`;
      })
      .finally(() => {
        pops.style.display = "none";
      });
  });

  searchGifBtn.addEventListener("click", function () {
    if (!apiKey || apiKey === "TUTAJ_WKLEJ_SWOJ_KLUCZ_GIPHY") {
      answer.innerHTML =
        "<p style='color: red;'>Błąd: Uzupełnij swój klucz API GIPHY w pliku env.js!</p>";
      return;
    }

    const query = searchInput.value.trim();
    if (!query) {
      answer.innerHTML =
        "<p style='color: red;'>Wpisz frazę, aby wyszukać GIF-y!</p>";
      return;
    }

    const params = new URLSearchParams({
      api_key: apiKey,
      q: query,
      limit: 12,
      rating: "g",
    });

    pops.style.display = "flex";
    answer.innerHTML = "";

    fetch(`https://api.giphy.com/v1/gifs/search?${params.toString()}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Błąd HTTP: ${response.status} (${response.statusText})`,
          );
        }
        return response.json();
      })
      .then((result) => {
        console.log("Wyniki wyszukiwania GIPHY:", result);
        const gifs = result.data || [];

        if (gifs.length === 0) {
          answer.innerHTML = `<p>Brak wyników dla frazy: <strong>${query}</strong>.</p>`;
          return;
        }

        let html = `<h3>Wyniki wyszukiwania dla: "${query}"</h3>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 15px;">`;

        gifs.forEach((gif) => {
          const gifUrl = gif.images.fixed_width.url;
          const title = gif.title || "GIF";

          html += `
            <div style="border: 1px solid #ccc; border-radius: 6px; padding: 8px; width: 200px; text-align: center;">
              <img src="${gifUrl}" alt="${title}" style="width: 100%; border-radius: 4px;" />
              <p style="font-size: 12px; margin: 6px 0 0 0; word-break: break-word;">${title}</p>
            </div>
          `;
        });

        html += `</div>`;
        answer.innerHTML = html;
      })
      .catch((error) => {
        console.error("Wystąpił błąd GIPHY (/search):", error);
        answer.innerHTML = `<p style="color: red;">Wystąpił błąd podczas pobierania danych: ${error.message}</p>`;
      })
      .finally(() => {
        pops.style.display = "none";
      });
  });
})();
