// Terminal interactiva junto al nombre: escribe un comando y pulsa Enter.
// Comandos:
//   clear                 reinicia la lluvia Matrix
//   cd formacion.txt      va a la sección y la destaca (igual con habilidades.txt y proyectos.txt)
//   cd                    vuelve al estado original (quita el destacado)
// Tab autocompleta comandos y ficheros ("cl" -> "clear", "cd f" -> "cd formacion.txt").
(() => {
  const input = document.getElementById("cmd-input");
  const output = document.getElementById("cmd-text");
  const title = document.querySelector(".cv-intro h1");
  if (!input || !output || !title) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduceMotion ? "auto" : "smooth";

  const sections = {
    formacion: document.getElementById("formacion"),
    habilidades: document.getElementById("habilidades"),
    proyectos: document.getElementById("proyectos"),
  };

  let errorTimer;

  function focusTerminal() {
    input.focus({ preventScroll: true });
  }

  function clearHighlight() {
    document
      .querySelectorAll(".cv-section.is-active")
      .forEach((section) => section.classList.remove("is-active"));
  }

  function cd(target) {
    // "cd" sin argumento: vuelve al inicio y quita el destacado
    if (!target) {
      clearHighlight();
      window.scrollTo({ top: 0, behavior });
      return true;
    }

    const section = sections[target.replace(/\.txt$/, "")];
    if (!section) return false;

    clearHighlight();
    section.classList.add("is-active");
    section.scrollIntoView({ behavior, block: "center" });
    return true;
  }

  // Minúsculas y sin tildes: "cd Formación.txt" también vale
  function normalize(raw) {
    return raw
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const COMMANDS = ["cd", "clear"];
  const FILES = ["formacion.txt", "habilidades.txt", "proyectos.txt"];

  function commonPrefix(words) {
    return words.reduce((prefix, word) => {
      let i = 0;
      while (i < prefix.length && prefix[i] === word[i]) i++;
      return prefix.slice(0, i);
    });
  }

  // Devuelve el texto autocompletado, o null si no hay nada que completar.
  // Con varias opciones completa solo la parte común, como hace bash.
  function complete(raw) {
    const text = normalize(raw).replace(/^\s+/, "");

    const cdArg = text.match(/^cd\s+(\S*)$/);
    if (cdArg) {
      const options = FILES.filter((file) => file.startsWith(cdArg[1]));
      if (!options.length) return null;
      return "cd " + commonPrefix(options);
    }

    if (/\s/.test(text)) return null;
    const options = COMMANDS.filter((command) => command.startsWith(text));
    if (!options.length) return null;
    if (options.length === 1) {
      return options[0] === "cd" ? "cd " : options[0];
    }
    return commonPrefix(options);
  }

  function run(raw) {
    const cmd = normalize(raw).trim();
    if (!cmd) return true;

    const [command, arg, ...rest] = cmd.split(/\s+/);

    if (command === "clear" && !arg) {
      window.matrixRain?.reset();
      return true;
    }
    if (command === "cd" && rest.length === 0) {
      return cd(arg);
    }
    return false;
  }

  // Refleja lo que se escribe detrás del nombre, antes del cursor
  input.addEventListener("input", () => {
    clearTimeout(errorTimer);
    output.classList.remove("is-error");
    output.textContent = input.value;
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const ok = run(input.value);
      input.value = "";

      if (ok) {
        output.textContent = "";
        return;
      }

      // Comando desconocido: se marca en rojo un momento y se borra
      output.classList.add("is-error");
      clearTimeout(errorTimer);
      errorTimer = setTimeout(() => {
        output.classList.remove("is-error");
        output.textContent = "";
      }, 700);
    } else if (e.key === "Tab" && input.value) {
      // Con la terminal vacía, Tab sigue moviendo el foco (p. ej. al botón Contactame)
      e.preventDefault();
      const completed = complete(input.value);
      if (completed !== null) {
        input.value = completed;
        input.dispatchEvent(new Event("input"));
      }
    } else if (e.key === "Escape") {
      input.value = "";
      output.textContent = "";
    }
  });

  // Escribir en cualquier parte de la página va a la terminal
  document.addEventListener("keydown", (e) => {
    if (e.target === input || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 || e.key === "Backspace") focusTerminal();
  });

  // En móvil: tocar el nombre abre el teclado
  title.addEventListener("click", focusTerminal);

  focusTerminal();
})();
