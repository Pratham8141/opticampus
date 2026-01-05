const bookcontainer = document.getElementById("books");
const input = document.getElementById("searchInput");
const button = document.getElementById("searchBtn");
const favbutton = document.getElementById("showfav");

const favBooks = JSON.parse(localStorage.getItem("favBooks")) || [];

function addBook(title, id, author, link) {
    const book = { id, title, author, link };
    favBooks.push(book);
    localStorage.setItem("favBooks", JSON.stringify(favBooks));
}

function removeBook(id) {
    const index = favBooks.findIndex(book => book.id === id);
    if (index !== -1) {
        favBooks.splice(index, 1);
        localStorage.setItem("favBooks", JSON.stringify(favBooks));
    }
}

button.addEventListener("click", () => {
    const query = input.value.trim();
    if (!query) return;

    bookcontainer.innerHTML = `<p>Loading books...</p>`;

    fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            const books = data.docs.slice(0, 10);
            if (books.length === 0) {
                bookcontainer.innerHTML = "<p>No books found. Try a different search!</p>";
                return;
            }

            bookcontainer.innerHTML = "";
            books.forEach(book => {
                const card = document.createElement("div");
                card.className = "book-card";

                const link = `https://openlibrary.org${book.key}`;
                const isFav = favBooks.some(fav => fav.id === book.key);

                card.innerHTML = `
                    <h3>${book.title}</h3>
                    <p>${book.author_name ? book.author_name[0] : "Unknown Author"}</p>
                    <i class="star-icon ${isFav ? 'fas' : 'far'} fa-star" title="Mark as Favourite"></i>
                `;

                card.addEventListener('click', (event) => {
                    if (event.target.classList.contains('star-icon')) {
                        if (favBooks.some(fav => fav.id === book.key)) {
                            removeBook(book.key);
                            event.target.classList.remove('fas');
                            event.target.classList.add('far');
                        } else {
                            addBook(book.title, book.key, book.author_name ? book.author_name[0] : "Unknown Author", link);
                            event.target.classList.remove('far');
                            event.target.classList.add('fas');
                        }
                        return;
                    }

                    window.open(link, "_blank");
                });

                card.style.cursor = "pointer";
                bookcontainer.appendChild(card);
            });
        })
        .catch(error => {
            bookcontainer.innerHTML = `<p style="color: red;">Failed to fetch books. Check your internet or try again later.</p>`;
            console.error("Error fetching books:", error);
        });
});

favbutton.addEventListener('click', () => {
    bookcontainer.innerHTML = '';
    if (favBooks.length === 0) {
        bookcontainer.innerHTML = "<p>No favorite books saved yet!</p>";
        return;
    }

    favBooks.forEach(book => {
        const card = document.createElement('div');
        card.className = "book-card";
        card.innerHTML = `
            <h3>${book.title}</h3>
            <p>${book.author}</p>
        `;
        card.style.cursor = "pointer";
        card.addEventListener('click', () => {
            window.open(book.link, "_blank");
        });
        bookcontainer.appendChild(card);
    });
});
