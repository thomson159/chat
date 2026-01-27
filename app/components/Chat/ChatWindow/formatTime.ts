export const formatTime = (ms: number) => {
  const totalSeconds = Math.ceil(ms / 1000);

  if (totalSeconds < 60) return `${totalSeconds}s`;
  if (totalSeconds < 3600) return `${Math.ceil(totalSeconds / 60)}m`;

  return `${Math.ceil(totalSeconds / 3600)}h`;
};
