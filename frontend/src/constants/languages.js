export const languages = [
  { value: "python", label: "Python", color: "#facc15" },
  { value: "javascript", label: "JavaScript", color: "#fde047" },
  { value: "typescript", label: "TypeScript", color: "#60a5fa" },
  { value: "java", label: "Java", color: "#fb923c" },
  { value: "c", label: "C", color: "#93c5fd" },
  { value: "cpp", label: "C++", color: "#38bdf8" },
  { value: "csharp", label: "C#", color: "#c084fc" },
  { value: "html", label: "HTML", color: "#f97316" },
  { value: "css", label: "CSS", color: "#60a5fa" },
  { value: "sql", label: "SQL", color: "#34d399" },
  { value: "json", label: "JSON", color: "#fbbf24" },
  { value: "go", label: "Go", color: "#22d3ee" },
  { value: "rust", label: "Rust", color: "#fb923c" },
  { value: "php", label: "PHP", color: "#a78bfa" },
  { value: "ruby", label: "Ruby", color: "#f87171" },
  { value: "shell", label: "Shell", color: "#4ade80" },
  { value: "yaml", label: "YAML", color: "#f472b6" },
  { value: "markdown", label: "Markdown", color: "#cbd5e1" },
  { value: "plaintext", label: "Plain Text", color: "#94a3b8" },
];

export const getLanguage = (value) => {
  return (
    languages.find((language) => language.value === value) || {
      value,
      label: value,
      color: "#94a3b8",
    }
  );
};