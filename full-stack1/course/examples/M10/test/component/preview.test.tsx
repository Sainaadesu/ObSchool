import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TaskPreview, type Task } from "../../src/TaskPreview";

test("empty input explains the problem without making a request", async () => {
  const user = userEvent.setup();
  const load = vi.fn<() => Promise<Task[]>>().mockResolvedValue([]);
  render(<TaskPreview load={load} />);
  await user.click(screen.getByRole("button", { name: "Хайх" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Хайх нэрээ бичнэ үү.");
  expect(load).not.toHaveBeenCalled();
});

test("loading prevents duplicate submit, then renders user-visible task states", async () => {
  const user = userEvent.setup();
  let release!: (tasks: Task[]) => void;
  const pending = new Promise<Task[]>((resolve) => { release = resolve; });
  const load = vi.fn().mockReturnValue(pending);
  render(<TaskPreview load={load} />);
  await user.type(screen.getByLabelText("Ажлын нэр"), " НОМ ");
  await user.click(screen.getByRole("button", { name: "Хайх" }));
  expect(screen.getByRole("status")).toHaveTextContent("Уншиж байна…");
  expect(screen.getByRole("button", { name: "Хайх" })).toBeDisabled();
  fireEvent.submit(screen.getByRole("form", { name: "Ажлын хайлт" }));
  expect(load).toHaveBeenCalledOnce();
  expect(load).toHaveBeenCalledWith("ном");
  await act(async () => { release([
    { id: 11, title: "Ном унших", done: false },
    { id: 22, title: "Код бичих", done: true },
  ]); });
  expect(await screen.findByText("Ном унших — Хийх")).toBeVisible();
  expect(screen.getByText("Код бичих — Дууссан")).toBeVisible();
  expect(screen.getByRole("button", { name: "Хайх" })).toBeEnabled();
});

test("failure keeps input for retry and successful empty result is distinct", async () => {
  const user = userEvent.setup();
  const load = vi.fn().mockRejectedValueOnce(new Error("private fixture details")).mockResolvedValueOnce([]);
  render(<TaskPreview load={load} />);
  await user.type(screen.getByLabelText("Ажлын нэр"), "Алхах");
  await user.click(screen.getByRole("button", { name: "Хайх" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Хайлтыг уншиж чадсангүй.");
  expect(screen.queryByText("private fixture details")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Ажлын нэр")).toHaveValue("Алхах");
  await user.click(screen.getByRole("button", { name: "Хайх" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Илэрц алга.");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
