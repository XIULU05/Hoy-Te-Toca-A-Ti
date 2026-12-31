/** A small scene boundary; future chapter controllers can subscribe to its change event. */
export class SceneManager extends EventTarget {
  #state = 'loading';
  #stage;
  constructor(stage) { super(); this.#stage = stage; }
  get state() { return this.#state; }
  set(state) {
    if (this.#state === state) return;
    const previous = this.#state;
    this.#state = state;
    this.#stage.dataset.state = state;
    this.dispatchEvent(new CustomEvent('change', { detail: { previous, state } }));
  }
}
