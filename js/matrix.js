// Fondo animado tipo "lluvia Matrix" detrás del CV
(() => {
  const canvas = document.getElementById("matrix");
  if (!canvas) return;

  // Respeta la preferencia del sistema de reducir movimiento
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.remove();
    return;
  }

  const ctx = canvas.getContext("2d");
  const chars =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789";
  const fontSize = 16;
  let columns = 0;
  let drops = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / fontSize);
    // Cada columna empieza a una altura aleatoria para que no caigan todas a la vez
    drops = Array.from(
      { length: columns },
      () => Math.random() * -(canvas.height / fontSize)
    );
  }

  function draw() {
    // Capa semitransparente del color de fondo: deja la estela que se desvanece
    ctx.fillStyle = "rgba(11, 15, 20, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#39ff88";
    ctx.font = `${fontSize}px "JetBrains Mono", Consolas, monospace`;

    for (let i = 0; i < columns; i++) {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * fontSize, drops[i] * fontSize);

      // Al salir por abajo, la columna vuelve arriba en un momento aleatorio
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  resize();
  window.addEventListener("resize", resize);

  // Permite reiniciar la lluvia desde la terminal (comando "clear")
  window.matrixRain = { reset: resize };
  setInterval(draw, 50);
})();
