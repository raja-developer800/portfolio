import { useEffect, useRef } from "react";

/**
 * Loads a scene after the page is interactive and passes it the latest state.
 * `load` must be a stable function that returns import(...) of a scene module.
 */
export function useScene(load, state) {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
    sceneRef.current?.update(state);
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    load().then(({ mount }) => {
      if (cancelled || !hostRef.current) return;
      sceneRef.current = mount(hostRef.current);
      sceneRef.current.update(stateRef.current);
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [load]);

  return hostRef;
}
