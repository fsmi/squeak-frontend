import { exec } from "child_process";
import fs from "fs";
import path from "path";

const output = path.join(process.cwd(), "licenses", "frontend.json");
exec("yarn licenses list --json --no-progress", (error, stdout, stderr) => {
  if (error) {
    console.error(`couldn't generate licenses: ${error}`);
    process.exit(1);
  }

  try {
    fs.writeFileSync(output, stdout, "utf8");
  } catch (error) {
    console.error(`couldn't save licenses: ${error}`);
    process.exit(1);
  }
});
