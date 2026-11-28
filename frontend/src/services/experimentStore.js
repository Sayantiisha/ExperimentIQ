
const STORAGE_KEY = "experimentiq_experiments";

export function getExperiments() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveExperiment(experiment) {
  const experiments = getExperiments();

  const updated = [
    {
      ...experiment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    },
    ...experiments,
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  return updated;
}

export function getExperimentMetrics(experiments) {
  const completed = experiments.filter(
    (item) => item.status === "Completed"
  );

  return {
    totalExperiments: experiments.length,
    completedExperiments: completed.length,
    runningExperiments: experiments.filter(
      (item) => item.status === "Running"
    ).length,
    plannedExperiments: experiments.filter(
      (item) => item.status === "Planned"
    ).length,
  };
}
