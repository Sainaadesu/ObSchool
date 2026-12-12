const status = document.querySelector("#status");
const work = document.querySelector("#work");
const list = document.querySelector("#tasks");
const search = document.querySelector("#search");
let csrfToken;
let tasks = [];

async function request(method, path, data) {
  const headers = {};
  if (method !== "GET") {
    headers["Content-Type"] = "application/json";
    headers["X-CSRF-Token"] = csrfToken;
  }
  const response = await fetch(path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? "Хүсэлт амжилтгүй.");
  if (body.data?.csrfToken) csrfToken = body.data.csrfToken;
  return body.data;
}

function show(message) { status.textContent = message; }
function render() {
  const needle = search.value.trim().toLowerCase();
  list.replaceChildren(...tasks.filter((task) => task.title.toLowerCase().includes(needle)).map((task) => {
    const row = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = task.title;
    const label = document.createElement("label");
    label.textContent = "Шинэ нэр";
    const input = document.createElement("input");
    input.value = task.title;
    input.maxLength = 80;
    label.append(input);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Нэр солих";
    edit.addEventListener("click", async () => {
      edit.disabled = true;
      try {
        await request("PATCH", `/api/tasks/${task.id}`, { title: input.value.trim() });
        await refresh();
        search.focus();
        show("Нэр шинэчиллээ.");
      } catch (error) { show(error.message); edit.disabled = false; }
    });
    row.append(title, label, edit);
    return row;
  }));
}
async function refresh() { tasks = await request("GET", "/api/tasks"); render(); }
async function submit(form, action) {
  const button = form.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  try { await action(); } catch (error) { show(error.message); }
  finally { button.disabled = false; }
}

document.querySelector("#register").addEventListener("submit", (event) => {
  event.preventDefault();
  void submit(event.currentTarget, async () => {
    await request("POST", "/api/auth/register", { email: document.querySelector("#register-email").value,
      password: document.querySelector("#register-password").value });
    show("Бүртгэлийн хүсэлт боловсруулагдлаа.");
  });
});
document.querySelector("#login").addEventListener("submit", (event) => {
  event.preventDefault();
  void submit(event.currentTarget, async () => {
    await request("POST", "/api/auth/login", { email: document.querySelector("#login-email").value,
      password: document.querySelector("#login-password").value });
    work.hidden = false;
    await refresh();
    document.querySelector("#title").focus();
    show("Нэвтэрлээ.");
  });
});
document.querySelector("#create").addEventListener("submit", (event) => {
  event.preventDefault();
  void submit(event.currentTarget, async () => {
    await request("POST", "/api/tasks", { title: document.querySelector("#title").value.trim() });
    document.querySelector("#title").value = "";
    await refresh();
    document.querySelector("#title").focus();
    show("Ажил үүслээ.");
  });
});
search.addEventListener("input", render);
document.querySelector("#logout").addEventListener("click", async () => {
  try {
    await request("POST", "/api/auth/logout", {});
    tasks = []; render(); work.hidden = true;
    await request("GET", "/api/csrf");
    document.querySelector("#login-email").focus();
    show("Гарлаа.");
  } catch (error) { show(error.message); }
});
try { await request("GET", "/api/csrf"); show("Бэлэн."); }
catch { show("Fixture эхэлсэнгүй."); }
