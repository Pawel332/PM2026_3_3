(function () {
  const randomGifBtn = document.getElementById("randomGifBtn");
  const tagInput = document.getElementById("tagInput");
  const searchGifBtn = document.getElementById("searchGifBtn");
  const searchInput = document.getElementById("searchInput");
  const limitSelect = document.getElementById("limitSelect");
  const answer = document.getElementById("answer");
  const paginationContainer = document.getElementById("pagination");
  const pops = document.getElementById("pop");

  const apiKey = typeof getGiphyApiKey === "function" ? getGiphyApiKey() : "";

  let currentQuery = "";
  let currentOffset = 0;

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
    paginationContainer.innerHTML = "";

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

  function fetchGifs(query, offset) {
    if (!apiKey || apiKey === "TUTAJ_WKLEJ_SWOJ_KLUCZ_GIPHY") {
      answer.innerHTML =
        "<p style='color: red;'>Błąd: Uzupełnij swój klucz API GIPHY w pliku env.js!</p>";
      return;
    }

    const limit = parseInt(limitSelect.value, 10) || 12;

    const params = new URLSearchParams({
      api_key: apiKey,
      q: query,
      limit: limit,
      offset: offset,
      rating: "g",
    });

    pops.style.display = "flex";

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
        console.log("Wyniki wyszukiwania GIPHY z paginacją:", result);
        const gifs = result.data || [];
        const pagination = result.pagination || {
          total_count: 0,
          count: 0,
          offset: 0,
        };

        if (gifs.length === 0) {
          answer.innerHTML = `<p>Brak wyników dla frazy: <strong>${query}</strong>.</p>`;
          paginationContainer.innerHTML = "";
          return;
        }

        currentQuery = query;
        currentOffset = offset;

        const currentPage = Math.floor(offset / limit) + 1;
        const totalPages = Math.ceil(pagination.total_count / limit);

        let html = `<h3>Wyniki wyszukiwania dla: "${query}" (znaleziono: ${pagination.total_count})</h3>`;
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

        const hasPrev = offset > 0;
        const hasNext = offset + pagination.count < pagination.total_count;

        paginationContainer.innerHTML = `
          <button id="prevPageBtn" ${!hasPrev ? "disabled" : ""}>&laquo; Poprzednia</button>
          <span>Strona <strong>${currentPage}</strong> z <strong>${totalPages}</strong></span>
          <button id="nextPageBtn" ${!hasNext ? "disabled" : ""}>Następna &raquo;</button>
        `;

        document
          .getElementById("prevPageBtn")
          .addEventListener("click", function () {
            const newOffset = Math.max(0, currentOffset - limit);
            fetchGifs(currentQuery, newOffset);
            window.scrollTo({ top: 0, behavior: "smooth" });
          });

        document
          .getElementById("nextPageBtn")
          .addEventListener("click", function () {
            const newOffset = currentOffset + limit;
            fetchGifs(currentQuery, newOffset);
            window.scrollTo({ top: 0, behavior: "smooth" });
          });
      })
      .catch((error) => {
        console.error("Wystąpił błąd GIPHY (/search):", error);
        answer.innerHTML = `<p style="color: red;">Wystąpił błąd podczas pobierania danych: ${error.message}</p>`;
        paginationContainer.innerHTML = "";
      })
      .finally(() => {
        pops.style.display = "none";
      });
  }

  searchGifBtn.addEventListener("click", function () {
    const query = searchInput.value.trim();
    if (!query) {
      answer.innerHTML =
        "<p style='color: red;'>Wpisz frazę, aby wyszukać GIF-y!</p>";
      paginationContainer.innerHTML = "";
      return;
    }
    fetchGifs(query, 0);
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      searchGifBtn.click();
    }
  });
})();
