
/* Navegación al editor S-140 y restauración de Reuniones. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const guide = document.getElementById('assignGuide');
  const week = document.getElementById('assignWeek');
  const button = document.getElementById('openS140Editor');

  if (!guide || !week || !button) return;

  const STORAGE_KEY = 'vmc_editor_retorno';

  const refresh = () => {
    button.disabled = !week.value;
  };

  week.addEventListener('change', refresh);

  button.addEventListener('click', () => {
    if (!guide.value || !week.value) return;

    // Guardar el punto exacto antes de entrar al editor.
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        guia: guide.value,
        semana: week.value
      })
    );

    const url = new URL('editor.html', location.href);
    url.searchParams.set('programa_id', week.value);

    location.assign(url.href);
  });

  // Restaurar la guía y la semana al volver.
  let restoring = false;

  function restoreSelection() {
    if (restoring || location.hash !== '#reuniones') return;

    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return;
    }

    if (!saved?.guia || !saved?.semana) return;

    // Esperar a que asignaciones.js termine de cargar las guías.
    if (![...guide.options].some(o => o.value === saved.guia)) {
      return;
    }

    restoring = true;

    if (guide.value !== saved.guia) {
      guide.value = saved.guia;
      guide.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // El selector de semanas se llena al cambiar de guía.
    if ([...week.options].some(o => o.value === saved.semana)) {
      week.value = saved.semana;
      week.dispatchEvent(new Event('change', { bubbles: true }));
      sessionStorage.removeItem(STORAGE_KEY);
    }

    restoring = false;
    refresh();
  }

  const observer = new MutationObserver(() => {
    refresh();
    restoreSelection();
  });

  observer.observe(guide, { childList: true, subtree: true });
  observer.observe(week, { childList: true, subtree: true });

  guide.addEventListener('change', restoreSelection);
  window.addEventListener('hashchange', restoreSelection);

  refresh();
  restoreSelection();
});
