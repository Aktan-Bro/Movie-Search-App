const apiKluch = "bffe4749";
const ssylka = "https://www.omdbapi.com/";

const shapka = document.getElementById("shapka");
const forma = document.getElementById("forma");
const pole = document.getElementById("pole");
const tabi = document.querySelectorAll(".tab");

const netRezultatov = document.getElementById("netRezultatov");
const rezultaty = document.getElementById("rezultaty");
const naideno = document.getElementById("naideno");
const spisok = document.getElementById("spisok");
const pokazano = document.getElementById("pokazano");
const knopkaNazad = document.getElementById("knopkaNazad");
const knopkaVpered = document.getElementById("knopkaVpered");

const kino = document.getElementById("kino");
const knopkaVernutsya = document.getElementById("knopkaVernutsya");

let zapros = "";
let tip = "movie";
let stranica = 1;
let vsego = 0;
let filmy = [];
let proshloeMesto = 0;

function chistka(tekst) {
  return String(tekst)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function est(znachenie) {
  return znachenie && znachenie !== "N/A";
}

async function iskat() {
  document.body.style.cursor = "progress";

  const pervaya = stranica * 2 - 1;
  const vtoraya = stranica * 2;
  const baza = `${ssylka}?apikey=${apiKluch}&s=${encodeURIComponent(zapros)}&type=${tip}`;

  try {
    const otvet1 = await fetch(`${baza}&page=${pervaya}`);
    const dannye1 = await otvet1.json();

    if (dannye1.Response === "False") {
      pokazatNet();
      return;
    }

    vsego = Number(dannye1.totalResults);
    let nashli = dannye1.Search;

    if (vsego > 10) {
      const otvet2 = await fetch(`${baza}&page=${vtoraya}`);
      const dannye2 = await otvet2.json();
      if (dannye2.Search) {
        nashli = nashli.concat(dannye2.Search);
      }
    }

    const zaprosy = nashli.map(function (film) {
      return fetch(`${ssylka}?apikey=${apiKluch}&i=${film.imdbID}&plot=short`).then(function (o) {
        return o.json();
      });
    });

    filmy = await Promise.all(zaprosy);
    pokazatFilmy();
  } catch (oshibka) {
    pokazatNet();
  } finally {
    document.body.style.cursor = "";
  }
}

function pokazatNet() {
  rezultaty.hidden = true;
  kino.hidden = true;
  netRezultatov.hidden = false;
  netRezultatov.textContent = `No results found for "${zapros}"`;
  document.body.style.cursor = "";
}

function pokazatFilmy() {
  let html = "";

  filmy.forEach(function (film) {
    let zhanr = "";
    if (est(film.Genre)) {
      zhanr = film.Genre;
    }
    if (est(film.Runtime)) {
      zhanr += " · " + film.Runtime;
    }

    let kartinka = "";
    if (est(film.Poster)) {
      kartinka = `<img src="${chistka(film.Poster)}" alt="${chistka(film.Title)}" loading="lazy">`;
    }

    html += `
      <button class="fil" type="button" data-id="${film.imdbID}">
        <div class="fil-afisha">
          ${kartinka}
          <span class="fil-god">${chistka(film.Year)}</span>
        </div>
        <p class="fil-nazvanie">${chistka(film.Title)}</p>
        <p class="fil-zhanr">${chistka(zhanr)}</p>
        <p class="fil-reiting">IMDb: <span class="zvezda">★</span> <b>${est(film.imdbRating) ? film.imdbRating : "-"}</b></p>
      </button>
    `;
  });

  spisok.innerHTML = html;

  let slovo = "Movies";
  if (tip === "series") {
    slovo = "TV Shows";
  }
  naideno.innerHTML = `Found <span>${vsego}</span> ${slovo}`;

  const s = (stranica - 1) * 20 + 1;
  let po = stranica * 20;
  if (po > vsego) {
    po = vsego;
  }
  pokazano.textContent = `Showing ${s} to ${po} of ${vsego} results`;

  knopkaNazad.disabled = stranica === 1;
  knopkaVpered.disabled = po >= vsego;

  netRezultatov.hidden = true;
  kino.hidden = true;
  rezultaty.hidden = false;
}

function otkrytKino(id) {
  const film = filmy.find(function (f) {
    return f.imdbID === id;
  });

  if (!film) {
    return;
  }

  proshloeMesto = window.scrollY;

  const kartinka = document.getElementById("kinoKartinka");
  if (est(film.Poster)) {
    kartinka.src = film.Poster;
  } else {
    kartinka.removeAttribute("src");
  }
  kartinka.alt = film.Title;

  document.getElementById("kinoGod").textContent = film.Year;
  document.getElementById("kinoNazvanie").textContent = film.Title;
  document.getElementById("kinoOpisanie").textContent = est(film.Plot) ? film.Plot : "";
  document.getElementById("kinoReiting").textContent = est(film.imdbRating) ? film.imdbRating : "-";
  document.getElementById("kinoRezhisser").textContent = est(film.Director) ? film.Director : "-";

  let zhanryHtml = "";
  if (est(film.Genre)) {
    film.Genre.split(", ").slice(0, 3).forEach(function (zhanr) {
      zhanryHtml += `<span class="zhanr">${chistka(zhanr)}</span>`;
    });
  }
  if (est(film.Runtime)) {
    zhanryHtml += `<span class="zhanr vremya">${chistka(film.Runtime)}</span>`;
  }
  document.getElementById("kinoZhanry").innerHTML = zhanryHtml;

  let akteryHtml = "";
  if (est(film.Actors)) {
    film.Actors.split(", ").forEach(function (akter) {
      akteryHtml += `<div>${chistka(akter)}</div>`;
    });
  } else {
    akteryHtml = "-";
  }
  document.getElementById("kinoAktery").innerHTML = akteryHtml;

  shapka.hidden = true;
  rezultaty.hidden = true;
  netRezultatov.hidden = true;
  kino.hidden = false;
  window.scrollTo(0, 0);
}

function vernutsyaKRezultatam() {
  kino.hidden = true;
  shapka.hidden = false;
  rezultaty.hidden = false;
  window.scrollTo(0, proshloeMesto);
}

forma.addEventListener("submit", function (e) {
  e.preventDefault();

  const tekst = pole.value.trim();
  if (tekst === "") {
    return;
  }

  zapros = tekst;
  stranica = 1;
  iskat();
});

tabi.forEach(function (tab) {
  tab.addEventListener("click", function () {
    tabi.forEach(function (t) {
      t.classList.remove("aktivnyi");
    });
    tab.classList.add("aktivnyi");

    tip = tab.dataset.tip;

    if (zapros !== "") {
      stranica = 1;
      iskat();
    }
  });
});

spisok.addEventListener("click", function (e) {
  const karta = e.target.closest(".fil");
  if (karta) {
    otkrytKino(karta.dataset.id);
  }
});

knopkaNazad.addEventListener("click", function () {
  if (stranica > 1) {
    stranica--;
    iskat();
    window.scrollTo(0, 0);
  }
});

knopkaVpered.addEventListener("click", function () {
  stranica++;
  iskat();
  window.scrollTo(0, 0);
});

knopkaVernutsya.addEventListener("click", vernutsyaKRezultatam);
