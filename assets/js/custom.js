(function () {
  "use strict";

  const BUSENOS = ["Planuojama", "Mokomasi", "Atlikta"];
  const SAUGYKLOS_RAKTAS = "cvKompetencijuBusenos";

  const PRADINIAI_IGUDZIAI = [
    { id: "kicad", pavadinimas: "PCB projektavimas KiCad aplinkoje", busena: "Atlikta", xp: 80 },
    { id: "python", pavadinimas: "Python duomenų analizė", busena: "Atlikta", xp: 60 },
    { id: "litavimas", pavadinimas: "Litavimas ir prototipų surinkimas", busena: "Atlikta", xp: 40 },
    { id: "stm32", pavadinimas: "STM32 programavimas C kalba", busena: "Mokomasi", xp: 70 },
    { id: "matlab", pavadinimas: "MATLAB modeliavimas", busena: "Mokomasi", xp: 50 },
    { id: "analogines", pavadinimas: "Analoginių grandinių analizė", busena: "Mokomasi", xp: 45 },
    { id: "emc", pavadinimas: "EMC ir signalo vientisumas", busena: "Planuojama", xp: 30 },
    { id: "fpga", pavadinimas: "FPGA ir Verilog", busena: "Planuojama", xp: 25 }
  ];

  const LYGIAI = [
    { lygis: 1, nuo: 0, iki: 50, rangas: "Pradedantysis" },
    { lygis: 2, nuo: 50, iki: 150, rangas: "Praktikantas" },
    { lygis: 3, nuo: 150, iki: 300, rangas: "Specialistas" },
    { lygis: 4, nuo: 300, iki: null, rangas: "Profesionalas" }
  ];

  const lenta = document.getElementById("cpBoard");
  let igudziai = [];

  function busenosKlase(busena) {
    return busena.toLowerCase();
  }

  function nuskaitytiIgudzius() {
    const rezultatas = PRADINIAI_IGUDZIAI.map(function (igudis) {
      return Object.assign({}, igudis);
    });

    let issaugota = null;
    try {
      issaugota = JSON.parse(localStorage.getItem(SAUGYKLOS_RAKTAS));
    } catch (klaida) {
      issaugota = null;
    }

    if (!issaugota || typeof issaugota !== "object") {
      return rezultatas;
    }

    rezultatas.forEach(function (igudis) {
      if (BUSENOS.includes(issaugota[igudis.id])) {
        igudis.busena = issaugota[igudis.id];
      }
    });

    return rezultatas;
  }

  function issaugotiBusenas() {
    const busenos = {};
    igudziai.forEach(function (igudis) {
      busenos[igudis.id] = igudis.busena;
    });

    try {
      localStorage.setItem(SAUGYKLOS_RAKTAS, JSON.stringify(busenos));
    } catch (klaida) {
      return;
    }
  }

  function sukurtiKortele(igudis) {
    const kortele = document.createElement("article");
    kortele.className = "cp-card cp-card--" + busenosKlase(igudis.busena);
    kortele.dataset.id = igudis.id;

    const virsus = document.createElement("div");
    virsus.className = "cp-card-top";

    const pavadinimas = document.createElement("h4");
    pavadinimas.className = "cp-card-title";
    pavadinimas.textContent = igudis.pavadinimas;

    const xp = document.createElement("span");
    xp.className = "cp-card-xp";
    xp.textContent = igudis.xp + " XP";

    virsus.append(pavadinimas, xp);

    const etikete = document.createElement("label");
    etikete.className = "cp-card-label";
    etikete.htmlFor = "busena-" + igudis.id;
    etikete.textContent = "Būsena";

    const pasirinkimas = document.createElement("select");
    pasirinkimas.className = "cp-card-select";
    pasirinkimas.id = "busena-" + igudis.id;
    pasirinkimas.dataset.id = igudis.id;

    BUSENOS.forEach(function (busena) {
      const parinktis = document.createElement("option");
      parinktis.value = busena;
      parinktis.textContent = busena;
      parinktis.selected = busena === igudis.busena;
      pasirinkimas.appendChild(parinktis);
    });

    kortele.append(virsus, etikete, pasirinkimas);
    return kortele;
  }

  function atvaizduotiLenta() {
    lenta.querySelectorAll(".cp-column").forEach(function (stulpelis) {
      const busena = stulpelis.dataset.status;
      const korteliuSritis = stulpelis.querySelector(".cp-cards");
      const stulpelioIgudziai = igudziai.filter(function (igudis) {
        return igudis.busena === busena;
      });

      korteliuSritis.replaceChildren();
      stulpelioIgudziai.forEach(function (igudis) {
        korteliuSritis.appendChild(sukurtiKortele(igudis));
      });

      stulpelis.querySelector(".cp-count").textContent = stulpelioIgudziai.length;
    });
  }

  function apskaiciuotiXp() {
    return igudziai
      .filter(function (igudis) {
        return igudis.busena === "Atlikta";
      })
      .reduce(function (suma, igudis) {
        return suma + igudis.xp;
      }, 0);
  }

  function nustatytiLygi(xp) {
    let esamas = LYGIAI[0];
    LYGIAI.forEach(function (lygis) {
      if (xp >= lygis.nuo) {
        esamas = lygis;
      }
    });
    return esamas;
  }

  function atnaujintiLygioInformacija(xp, lygis) {
    document.getElementById("cpXp").textContent = xp;
    document.getElementById("cpLevel").textContent = lygis.lygis;
    document.getElementById("cpRank").textContent = lygis.rangas;

    document.querySelectorAll("#cpLevels li").forEach(function (elementas) {
      elementas.classList.toggle("is-active", Number(elementas.dataset.level) === lygis.lygis);
    });
  }

  function atnaujintiProgresoJuosta(xp, lygis) {
    let procentai;
    let tekstas;
    let pabaiga;

    if (lygis.iki === null) {
      procentai = 100;
      tekstas = "Pasiektas aukščiausias lygis";
      pabaiga = "MAX";
    } else {
      const surinkta = xp - lygis.nuo;
      const reikia = lygis.iki - lygis.nuo;
      procentai = (surinkta / reikia) * 100;
      tekstas = surinkta + " / " + reikia + " XP iki " + (lygis.lygis + 1) + " lygio";
      pabaiga = lygis.iki + " XP";
    }

    const suapvalinta = Math.round(procentai);
    const juosta = document.getElementById("cpProgressBar");

    document.getElementById("cpProgressFill").style.width = procentai + "%";
    juosta.setAttribute("aria-valuenow", suapvalinta);
    juosta.classList.toggle("is-max", lygis.iki === null);
    document.getElementById("cpProgressText").textContent = tekstas;
    document.getElementById("cpProgressFrom").textContent = lygis.nuo + " XP";
    document.getElementById("cpProgressTo").textContent = pabaiga;
    document.getElementById("cpProgressPercent").textContent = suapvalinta + "%";
  }

  function atnaujintiStatistika() {
    const viso = igudziai.length;
    const atlikta = igudziai.filter(function (igudis) {
      return igudis.busena === "Atlikta";
    }).length;
    const procentai = viso > 0 ? Math.round((atlikta / viso) * 100) : 0;

    document.getElementById("cpTotal").textContent = viso;
    document.getElementById("cpDone").textContent = atlikta;
    document.getElementById("cpPercent").textContent = procentai + "%";
  }

  function atnaujintiModuli() {
    atvaizduotiLenta();
    const xp = apskaiciuotiXp();
    const lygis = nustatytiLygi(xp);
    atnaujintiLygioInformacija(xp, lygis);
    atnaujintiProgresoJuosta(xp, lygis);
    atnaujintiStatistika();
  }

  function keistiBusena(id, naujaBusena) {
    const igudis = igudziai.find(function (elementas) {
      return elementas.id === id;
    });

    if (!igudis || !BUSENOS.includes(naujaBusena) || igudis.busena === naujaBusena) {
      return;
    }

    igudis.busena = naujaBusena;
    issaugotiBusenas();
    atnaujintiModuli();

    const perkelta = lenta.querySelector('.cp-card[data-id="' + id + '"]');
    if (perkelta) {
      perkelta.classList.add("cp-card--moved");
      perkelta.querySelector(".cp-card-select").focus({ preventScroll: true });
    }
  }

  if (lenta) {
    igudziai = nuskaitytiIgudzius();
    atnaujintiModuli();

    lenta.addEventListener("change", function (ivykis) {
      if (ivykis.target.matches(".cp-card-select")) {
        keistiBusena(ivykis.target.dataset.id, ivykis.target.value);
      }
    });
  }

  const forma = document.getElementById("contactForm");

  if (!forma) {
    return;
  }

  const RAIDES = /^\p{L}+$/u;
  const EL_PASTAS = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const TELEFONAS = /^\+370 6\d{2} \d{5}$/;
  const IVERTINIMAS = /^(10|[1-9])$/;

  function tikrintiIvertinima(reiksme, laukas) {
    if (laukas.validity.badInput) {
      return "Įvertinimas turi būti skaičius nuo 1 iki 10.";
    }
    if (!reiksme) {
      return "Įveskite įvertinimą nuo 1 iki 10.";
    }
    if (!IVERTINIMAS.test(reiksme)) {
      return "Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.";
    }
    return "";
  }

  const laukai = [
    {
      id: "cfVardas",
      raktas: "vardas",
      etikete: "Vardas",
      tikrinti: function (reiksme) {
        if (!reiksme) return "Įveskite vardą.";
        if (!RAIDES.test(reiksme)) return "Vardą gali sudaryti tik raidės.";
        return "";
      }
    },
    {
      id: "cfPavarde",
      raktas: "pavarde",
      etikete: "Pavardė",
      tikrinti: function (reiksme) {
        if (!reiksme) return "Įveskite pavardę.";
        if (!RAIDES.test(reiksme)) return "Pavardę gali sudaryti tik raidės.";
        return "";
      }
    },
    {
      id: "cfElPastas",
      raktas: "elPastas",
      etikete: "El. paštas",
      tikrinti: function (reiksme) {
        if (!reiksme) return "Įveskite el. pašto adresą.";
        if (!EL_PASTAS.test(reiksme)) return "Neteisingas el. pašto formatas, pvz. vardenis@pastas.lt.";
        return "";
      }
    },
    {
      id: "cfTelefonas",
      raktas: "telefonas",
      etikete: "Tel. numeris",
      tikrinti: function (reiksme) {
        if (!reiksme) return "Įveskite telefono numerį.";
        if (!TELEFONAS.test(reiksme)) return "Numeris turi atitikti formatą +370 6xx xxxxx.";
        return "";
      }
    },
    {
      id: "cfAdresas",
      raktas: "adresas",
      etikete: "Adresas",
      tikrinti: function (reiksme) {
        if (!reiksme) return "Įveskite adresą.";
        return "";
      }
    },
    {
      id: "cfKlausimas1",
      raktas: "dizainoIvertinimas",
      etikete: "Svetainės dizaino įvertinimas",
      ivertinimas: true,
      tikrinti: tikrintiIvertinima
    },
    {
      id: "cfKlausimas2",
      raktas: "informacijosAiskumas",
      etikete: "Informacijos aiškumo įvertinimas",
      ivertinimas: true,
      tikrinti: tikrintiIvertinima
    },
    {
      id: "cfKlausimas3",
      raktas: "rekomendavimoTikimybe",
      etikete: "Rekomendavimo tikimybė",
      ivertinimas: true,
      tikrinti: tikrintiIvertinima
    }
  ];

  laukai.forEach(function (laukas) {
    laukas.elementas = document.getElementById(laukas.id);
    laukas.klaida = document.getElementById(laukas.id + "Error");
  });

  const siustiMygtukas = document.getElementById("cfSubmit");
  const isvalytiMygtukas = document.getElementById("cfClear");
  const rezultatoSritis = document.getElementById("cfResult");
  const rezultatoSarasas = document.getElementById("cfResultList");
  const vidurkioEilute = document.getElementById("cfAverage");
  const telefonoLaukas = document.getElementById("cfTelefonas");

  function gautiReiksme(laukas) {
    return laukas.elementas.value.trim();
  }

  function gautiKlaida(laukas) {
    return laukas.tikrinti(gautiReiksme(laukas), laukas.elementas);
  }

  function rodytiBusena(laukas) {
    const klaida = gautiKlaida(laukas);
    const elementas = laukas.elementas;

    elementas.classList.toggle("cv-invalid", klaida !== "");
    elementas.classList.toggle("cv-valid", klaida === "");
    elementas.setAttribute("aria-invalid", klaida !== "" ? "true" : "false");
    laukas.klaida.textContent = klaida;
  }

  function isvalytiBusena(laukas) {
    laukas.elementas.classList.remove("cv-invalid", "cv-valid");
    laukas.elementas.removeAttribute("aria-invalid");
    laukas.klaida.textContent = "";
    delete laukas.elementas.dataset.palietas;
  }

  function formaTeisinga() {
    return laukai.every(function (laukas) {
      return gautiKlaida(laukas) === "";
    });
  }

  function atnaujintiMygtuka() {
    siustiMygtukas.disabled = !formaTeisinga();
  }

  function formatuotiTelefona(reiksme) {
    const skaitmenys = reiksme
      .replace(/\D/g, "")
      .replace(/^[^6]+/, "")
      .slice(0, 8);

    if (!skaitmenys) {
      return "";
    }

    let rezultatas = "+370 " + skaitmenys.slice(0, 3);
    if (skaitmenys.length > 3) {
      rezultatas += " " + skaitmenys.slice(3);
    }
    return rezultatas;
  }

  telefonoLaukas.addEventListener("beforeinput", function (ivykis) {
    if (ivykis.inputType === "insertText" && ivykis.data && /\D/.test(ivykis.data)) {
      ivykis.preventDefault();
    }
  });

  laukai.forEach(function (laukas) {
    laukas.elementas.addEventListener("input", function () {
      if (laukas.elementas === telefonoLaukas) {
        telefonoLaukas.value = formatuotiTelefona(telefonoLaukas.value);
      }
      laukas.elementas.dataset.palietas = "true";
      rodytiBusena(laukas);
      atnaujintiMygtuka();
    });

    laukas.elementas.addEventListener("blur", function () {
      if (laukas.elementas.dataset.palietas || gautiReiksme(laukas) !== "") {
        laukas.elementas.dataset.palietas = "true";
        rodytiBusena(laukas);
      }
    });
  });

  function surinktiDuomenis() {
    const duomenys = {};
    laukai.forEach(function (laukas) {
      const reiksme = gautiReiksme(laukas);
      duomenys[laukas.raktas] = laukas.ivertinimas ? Number(reiksme) : reiksme;
    });
    return duomenys;
  }

  function apskaiciuotiVidurki(duomenys) {
    const ivertinimai = laukai
      .filter(function (laukas) {
        return laukas.ivertinimas;
      })
      .map(function (laukas) {
        return duomenys[laukas.raktas];
      });

    const suma = ivertinimai.reduce(function (viso, reiksme) {
      return viso + reiksme;
    }, 0);

    return suma / ivertinimai.length;
  }

  function rodytiDuomenis(duomenys) {
    rezultatoSarasas.replaceChildren();

    laukai.forEach(function (laukas) {
      const eilute = document.createElement("li");
      const pavadinimas = document.createElement("strong");
      pavadinimas.textContent = laukas.etikete + ":";
      eilute.append(pavadinimas, " " + duomenys[laukas.raktas]);
      rezultatoSarasas.appendChild(eilute);
    });

    const vidurkis = apskaiciuotiVidurki(duomenys);
    vidurkioEilute.textContent = duomenys.vardas + " " + duomenys.pavarde + ": " + vidurkis.toFixed(1);
    rezultatoSritis.hidden = false;
  }

  forma.addEventListener("submit", function (ivykis) {
    ivykis.preventDefault();

    if (!formaTeisinga()) {
      laukai.forEach(function (laukas) {
        laukas.elementas.dataset.palietas = "true";
        rodytiBusena(laukas);
      });
      atnaujintiMygtuka();
      return;
    }

    const duomenys = surinktiDuomenis();
    console.log(duomenys);
    rodytiDuomenis(duomenys);
  });

  isvalytiMygtukas.addEventListener("click", function () {
    forma.reset();
    laukai.forEach(isvalytiBusena);
    rezultatoSarasas.replaceChildren();
    vidurkioEilute.textContent = "";
    rezultatoSritis.hidden = true;
    atnaujintiMygtuka();
  });

  atnaujintiMygtuka();
})();
