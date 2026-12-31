import { soundStart,soundStop } from './villa/audio.js';
import { SceneManager } from './scene-manager.js';
import { WinterAtmosphere } from './villa/nieve.js';

const stage = document.querySelector('#stage');
const start = document.querySelector('#start-button');
const intro = document.querySelector('#intro');
const welcome = document.querySelector('#welcome');
const status = document.querySelector('#scene-status');
const scene = new SceneManager(stage);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const atmosphere = new WinterAtmosphere(stage, reducedMotion);
let game;

function resize() {
  const viewport = window.visualViewport;
  const width = viewport?.width || window.innerWidth;
  const height = viewport?.height || window.innerHeight;
  stage.style.setProperty('--s', Math.min(width / 390, height / 844));
}
resize();
addEventListener('resize', resize);
window.visualViewport?.addEventListener('resize', resize);

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function begin() {
  if (scene.state !== 'ready' || start.disabled) return;
  try{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}
  soundStart();
  start.disabled = true;
  // Descargar módulos durante la despedida de la portada.
  const modules = game ? null : import('./villa/juego.js');
  modules?.catch(() => {});
  start.classList.add('is-pressed');
  await wait(reducedMotion.matches ? 0 : 140);
  scene.set('departing');
  atmosphere.depart();
  intro.inert = true;
  status.textContent = 'Este momento es para ti.';
  await wait(reducedMotion.matches ? 0 : 820);
  try {
    if (!game) {
      const { createGame } = await modules;
      game = await createGame(stage, returnToSky);
    }
    stage.classList.add('is-playing');
    atmosphere.pause();
    game.show();
    scene.set('playing');
    
  } catch (error) {
    soundStop();console.error('No se pudo iniciar WebGL.', error);
    intro.inert = false;
    start.disabled = false;
    start.classList.remove('is-pressed');
    start.querySelector('span:last-child').textContent = 'Reintentar';
    scene.set('ready');
    status.textContent = 'No se pudo iniciar WebGL. Puedes volver a intentarlo.';
  }
}

async function returnToSky() {
  if (scene.state !== 'playing') return;
  game.hide();soundStop();
  stage.classList.remove('is-playing');
  atmosphere.start();
  welcome.classList.remove('is-visible');
  welcome.inert = true;
  await wait(reducedMotion.matches ? 0 : 650);
  welcome.hidden = true;
  intro.inert = false;
  start.classList.remove('is-pressed');
  start.disabled = false;
  atmosphere.reset();
  scene.set('ready');
  status.textContent = 'Bajo este cielo, hoy te toca recibir.';
  start.focus({ preventScroll: true });
}
start.addEventListener('click', begin);
document.querySelector('#return-button').addEventListener('click', returnToSky);


try {
  await Promise.all([
    document.fonts.ready,
    ...Array.from(document.images).map(image => image.decode()),
  ]);
  atmosphere.start();
  document.querySelector('#loading-screen').classList.add('is-hidden');
  start.disabled = false;
  scene.set('ready');
  status.textContent = 'Para ti, que siempre escuchas. Empezar está listo.';
} catch (error) {
  document.querySelector('#loading-screen').classList.add('is-hidden');
  status.textContent = 'No se pudo cargar la escena. Recarga la página para volver a intentarlo.';
  console.error('No se pudieron cargar los recursos de la escena.', error);
}

// Observable, read-only diagnostics for visual checks and future scene integrations.
window.hoy = Object.freeze({ get state() { return scene.state; }, get motionReduced() { return reducedMotion.matches; }, get gameplay() { return game?.snapshot(); } });
