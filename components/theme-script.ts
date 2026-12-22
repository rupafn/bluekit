/** Runs before the page is drawn, so it doesn't flash. */
export const THEME_SCRIPT = `try{const t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}`;
