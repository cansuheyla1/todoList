
document.getElementById("openSearch").onclick = function (e) {
    e.preventDefault();
    document.querySelector(".search-bar").style.display = "flex";
}

document.getElementById("SearchClose").addEventListener("click", () => {
    document.querySelector(".search-bar").style.display = "none";
});