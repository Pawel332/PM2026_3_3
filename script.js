(function() {
  const randomGifBtn = document.getElementById("randomGifBtn");
  const tagInput = document.getElementById("tagInput");
  const answer = document.getElementById("answer");
  const pops = document.getElementById("pop");

  const apiKey = typeof getGiphyApiKey === "function" ? getGiphyApiKey() : "";

  randomGifBtn.addEventListener("click", function() {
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
        console.log("Odpowiedź GIPHY:", result);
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
        console.error("Wystąpił błąd GIPHY:", error);
        answer.innerHTML = `<p style="color: red;">Wystąpił błąd podczas pobierania danych: ${error.message}</p>`;
      })
      .finally(() => {
        pops.style.display = "none";
      });
  });
})();