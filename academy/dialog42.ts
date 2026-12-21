export function ask(message: string, secret = false): Promise<string | null> {
  return new Promise((resolve) => {
    const modal = document.createElement("dialog");
    modal.className = "panel modal42";
    modal.setAttribute("aria-label", "Confirmación de Radica");
    const form = document.createElement("form");
    form.method = "dialog";
    const title = document.createElement("small");
    title.textContent = "Radica · Mi perfil";
    const body = document.createElement("p");
    body.textContent = message;
    form.append(title, body);
    const field = document.createElement("input");
    if (secret) {
      field.type = "password";
      field.required = true;
      field.autocomplete = "off";
      field.setAttribute("aria-label", "Código de recuperación");
      form.append(field);
    }
    const row = document.createElement("div");
    row.className = "row";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Cancelar";
    cancel.onclick = () => modal.close();
    const ok = document.createElement("button");
    ok.type = "submit";
    ok.textContent = "Confirmar";
    ok.value = "yes";
    ok.className = "primary";
    row.append(cancel, ok);
    form.append(row);
    modal.append(form);
    modal.addEventListener(
      "close",
      () => {
        const value =
          modal.returnValue === "yes" ? (secret ? field.value : "yes") : null;
        modal.remove();
        resolve(value);
      },
      { once: true },
    );
    (document.querySelector(".app") ?? document.body).append(modal);
    modal.showModal();
    if (secret) field.focus();
    else cancel.focus();
  });
}
