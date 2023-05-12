export const semesters: string[] = generateSemesters();

function generateSemesters() {
  const semesters: string[] = [];
  for (let year = new Date().getFullYear(); year >= 2015; year--) {
    semesters.push(`WS${year}`);
    semesters.push(`SS${year}`);
  }
  return semesters;
}
