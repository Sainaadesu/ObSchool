import { createRoot } from "react-dom/client";
import { TaskPreview } from "../src/TaskPreview";
import { filterTitles } from "../src/logic";
const tasks = [{ id: 11, title: "Ном унших", done: false }];
createRoot(document.getElementById("root")!).render(<>
  <h1>Component-ийн зохиосон өгөгдлийн demo</h1>
  <p>Энэ хуудас API/DB-тай холбогдоогүй. Бодит E2E нь тусдаа session fixture ашиглана.</p>
  <TaskPreview load={async (query) => filterTitles(tasks, query)} />
</>);
