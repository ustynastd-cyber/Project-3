const loginForm = document.getElementById("loginForm");

loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("userName");
    const name = nameInput.value.trim();

    if (!name) {
        alert("Введіть ім'я, будь ласка.");
        return;
    }

    saveUser({ name });
    window.location.href = "index.html";
});
