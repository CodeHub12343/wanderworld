import { Outlet } from "react-router-dom";
import AppNav from "./AppNav";
import Logo from "./Logo";
import styles from "./Sidebar.module.css";
import { useCities } from "../contexts/CitiesContext";
import Stats from "./Stats";

function Sidebar() {
  return (
    <div className={styles.sidebar}>
      <Logo />
      <AppNav />

      <Outlet />
      <Stats />

      <div style={{ marginTop: "1rem", display: "flex", gap: "0.6rem" }}>
        <ExportButton />
        <ImportButton />
      </div>

      <footer className={styles.footer}>
        <p className={styles.copyright}>
          &copy; Copyright {new Date().getFullYear()} by WorldWise Inc.
        </p>
      </footer>
    </div>
  );
}

export default Sidebar;

function ExportButton() {
  const { cities } = useCities();
  function handleExport() {
    const payload = { cities };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `worldwise-export-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return <button onClick={handleExport}>Export</button>;
}

function ImportButton() {
  const { bulkImport } = useCities();

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const data = JSON.parse(text);
        await bulkImport(data);
        alert("Import complete");
      } catch (e) {
        alert("Invalid JSON file");
      }
    };
    input.click();
  }

  return <button onClick={handleImport}>Import</button>;
}
