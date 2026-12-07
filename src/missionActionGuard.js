// A render may not have committed when a second tap arrives. Claim the
// interaction synchronously, without making valid actions wait for motion.
export function createMissionActionGuard() {
  const claimed = new Set();
  return (step, action) => {
    const key = step + ':' + action;
    if (claimed.has(key)) return false;
    claimed.add(key);
    return true;
  };
}
