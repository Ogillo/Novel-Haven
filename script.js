document.addEventListener('DOMContentLoaded', () => {
    // --- Sample Data Structure (with author) ---
    const novels = [
        {
            id: 'n1',
            title: 'The Great Code Mystery',
            author: 'Elias Syntax',
            chapters: [
                {
                    title: 'Chapter 1: The First Commit',
                    content: `In the quiet glow of his monitor, Elias felt the familiar rush of a new project. The air in the server room was crisp, smelling faintly of ozone and ambition. His fingers hovered over the keyboard, ready to type the first line of what he hoped would be his masterpiece: the Mahlon Novel Haven. He knew the challenge wasn't just in the front-end, but in managing the massive data of stories. The core loop, he thought, was the key. He clicked 'Enter', and the journey began.\n\nHe envisioned a world where readers could lose themselves in text without distraction, where the design served the story, not the other way around. He began sketching the layout, focusing on readability and contrast. This chapter is just a placeholder, but it represents the initial spark of creation, the moment HTML meets the imagination.`
                },
                {
                    title: 'Chapter 2: Debugging the Dawn',
                    content: `The second day brought bugs, as they always do. A stray semicolon, an unclosed tag—tiny, insidious errors that could bring down the whole structure. Elias leaned back, taking a sip of cold coffee. He realized that debugging wasn't about finding mistakes; it was about understanding flow. He applied a quick patch to the CSS, smoothing the layout, and the reading pane sprang to life, finally clean and elegant. The next challenge was the navigation logic, ensuring a seamless jump from one chapter to the next.\n\nThe code for chapter switching was simple but crucial: check the current index, update the state, and re-render the content. Failure to do so would trap the reader in a loop. With a satisfying click, the 'Next Chapter' button turned active, a small victory in the vast landscape of web development.`
                }
            ]
        },
        {
            id: 'n2',
            title: 'Journey to the CSS Star',
            author: 'Captain Cascade',
            chapters: [
                {
                    title: 'Chapter 1: The Flexbox Frontier',
                    content: `Their spaceship, named 'Flexbox', cut through the cosmos. Commander Grid looked across the viewport at the swirling nebula of unstyled HTML. "We need alignment, Grid," said Captain CSS. "Prepare the positioning arrays. We must center the content, no matter the screen size." This voyage required precision and responsiveness, traits harder to achieve than traversing light years.\n\nThey activated the media queries, adapting the viewport to the changing gravitational forces of different device screens. The mission was clear: universal readability. Only then could they truly claim this corner of the web as the Mahlon Novel Haven.`
                }
            ]
        }
    ];

    // --- Trending Novels (hardcoded with covers & categories) ---
    const trendingNovels = [
        {
            id: 't1',
            title: 'The Great Code Mystery',
            author: 'Elias Syntax',
            cover: 'https://covers.openlibrary.org/b/id/8319251-L.jpg',
            genre: 'Mystery'
        },
        {
            id: 't2',
            title: 'Journey to the CSS Star',
            author: 'Captain Cascade',
            cover: 'https://placehold.co/300x450?text=CSS+Star',
            genre: 'Sci-Fi'
        },
        {
            id: 't3',
            title: 'Design Patterns in Web',
            author: 'Ada Layout',
            cover: 'https://placehold.co/300x450?text=Design+Patterns',
            genre: 'Tech'
        },
        {
            id: 't4',
            title: 'Responsive Nights',
            author: 'Rita Grid',
            cover: 'https://placehold.co/300x450?text=Responsive',
            genre: 'Drama'
        }
    ];

    // --- Search State ---
    let searchPage = 1;
    let currentQuery = '';

    // --- DOM Elements ---
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const searchCount = document.getElementById('search-count');
        // We'll reuse the novel-grid element for search results
        const searchGrid = document.getElementById('novel-grid');
        const loadMoreBtn = document.getElementById('load-more-btn');
    const novelListSelect = document.getElementById('novel-list');
    const novelGrid = document.getElementById('novel-grid'); // NEW
    const readingArea = document.getElementById('reading-area'); // NEW
    const novelTitleDisplay = document.getElementById('novel-title');
    const chapterTitleDisplay = document.getElementById('chapter-title');
    const novelContentDisplay = document.getElementById('novel-content');
    const prevChapterBtn = document.getElementById('prev-chapter');
    const nextChapterBtn = document.getElementById('next-chapter');
    const chapterInfoDisplay = document.getElementById('chapter-info');

    // --- State Variables ---
    let currentNovel = null;
    let currentChapterIndex = 0;

    // --- Initialization ---

    function initializeNovelLibrary() {
        // 1. Populate Dropdown (for 'Currently Reading' selector)
        novelListSelect.innerHTML = '<option value="">--- Select a Novel ---</option>';
        novels.forEach(novel => {
            const option = document.createElement('option');
            option.value = novel.id;
            option.textContent = novel.title;
            novelListSelect.appendChild(option);
        });

        // 2. Generate Novel Cards for the Grid
        if (novelGrid) {
            novelGrid.innerHTML = '';
            novels.forEach(novel => {
                const card = document.createElement('div');
                card.classList.add('novel-card');
                card.setAttribute('data-novel-id', novel.id);
                card.innerHTML = `\n                    <div class="cover-placeholder">Cover Art Here</div>\n                    <h3>${novel.title}</h3>\n                    <p>By: ${novel.author}</p>\n                    <p>${novel.chapters.length} Chapters</p>\n                `;
                // Attach the click handler to the card
                card.addEventListener('click', () => {
                    loadNovel(novel.id);
                    showReadingArea();
                });
                // animate in
                card.classList.add('animate-in');
                novelGrid.appendChild(card);
            });
        }

        // 3. Render Trending
        const trendingGrid = document.getElementById('trending-grid');
        if (trendingGrid) {
            trendingGrid.innerHTML = '';
            trendingNovels.forEach(item => {
                const card = document.createElement('div');
                card.classList.add('novel-card');
                card.innerHTML = `
                    <div class="cover-placeholder small" style="background-image:url('${item.cover}'); background-size:cover; background-position:center"></div>
                    <h3>${item.title}</h3>
                    <p>By: ${item.author}</p>
                `;
                card.addEventListener('click', () => {
                    // Find a matching sample novel, else load as a one-shot read
                    // Try to find by title
                    const find = novels.find(n => n.title === item.title);
                    if (find) {
                        loadNovel(find.id);
                    } else {
                        // Show minimal read view with placeholder content
                        currentNovel = { title: item.title, chapters: [{ title: 'Excerpt', content: `This is a preview for ${item.title} by ${item.author}.` } ] };
                        currentChapterIndex = 0;
                        updateReadingArea();
                        showReadingArea();
                    }
                });
                card.classList.add('animate-in');
                trendingGrid.appendChild(card);
            });
        }
    }

    function loadNovel(novelId) {
        currentNovel = novels.find(n => n.id === novelId);
        currentChapterIndex = 0;
        if (currentNovel) {
            updateReadingArea();
            showReadingArea();
            // Sync the dropdown selection
            novelListSelect.value = novelId;
        } else {
            // Reset to default view
            novelTitleDisplay.textContent = "Welcome to Mahlon Novel Haven";
            chapterTitleDisplay.textContent = "Start Reading Now";
            novelContentDisplay.innerHTML = `<p>Select a novel from the library below to begin your reading journey. Our platform offers a comfortable and distraction-free environment for enjoying your favorite stories.</p>`;
            updateControls();
                hideReadingArea();
        }
    }

    // --- Search Helpers ---
    function clearSearchResults() {
        if (searchGrid) searchGrid.innerHTML = '';
        loadMoreBtn.classList.add('hidden');
        if (searchCount) {
            searchCount.classList.add('hidden');
            searchCount.textContent = '';
        }
    }

    function renderSearchResults(docs, append = false) {
        if (!append) searchGrid.innerHTML = '';
        if (docs.length === 0 && !append) {
            searchGrid.innerHTML = '<p>No results found.</p>';
            if (searchCount) searchCount.classList.remove('hidden');
            return;
        }

        docs.forEach(doc => {
            const card = document.createElement('div');
            card.classList.add('novel-card');
            const title = doc.title || 'Untitled';
            const author = (doc.author_name && doc.author_name.length) ? doc.author_name.join(', ') : 'Unknown';
            let cover = '';
            if (doc.cover_i) cover = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
            card.innerHTML = `
                <div class="cover-placeholder" style="background-image: url('${cover || 'https://placehold.co/300x450?text=No+Cover'}'); background-size:cover; background-position:center"></div>
                <h3>${title}</h3>
                <p>By: ${author}</p>
            `;
            card.addEventListener('click', () => {
                // Display a simple 'preview' in reading area using available data
                currentNovel = { title: title, chapters: [{ title: 'Preview', content: doc.first_sentence ? (typeof doc.first_sentence === 'string' ? doc.first_sentence : doc.first_sentence.join(' ')) : 'No preview available.' }] };
                currentChapterIndex = 0;
                updateReadingArea();
                showReadingArea();
            });
            card.classList.add('animate-in');
            searchGrid.appendChild(card);
        });
        // search results are visible when novel-grid has content; show count
        if (searchCount) searchCount.classList.remove('hidden');
    }

    async function searchOpenLibrary(query, page = 1) {
        if (!query || query.trim() === '') return;
        currentQuery = query;
        searchPage = page;
        const limit = 10;
        try {
            const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
            const resp = await fetch(url);
            const data = await resp.json();
            const docs = data.docs || [];
            if (page === 1) clearSearchResults();
            renderSearchResults(docs, page > 1);
            // Show count
            if (searchCount) searchCount.textContent = `${data.numFound || docs.length} results found`;
            // Show load more if more pages available
            const resultsShown = (page * limit);
            if ((data.numFound || 0) > resultsShown) {
                loadMoreBtn.classList.remove('hidden');
            } else {
                loadMoreBtn.classList.add('hidden');
            }
        } catch (err) {
            console.error('Search failed', err);
        }
    }

    /**
     * Toggles the visibility of the reading area
     */
    function showReadingArea() {
        if (readingArea) {
            readingArea.classList.remove('hidden');
            readingArea.scrollIntoView({ behavior: 'smooth' });
        }
    }

    function hideReadingArea() {
        if (readingArea) {
            readingArea.classList.add('hidden');
        }
    }

    function updateReadingArea() {
        if (!currentNovel) return;

        const chapter = currentNovel.chapters[currentChapterIndex];

        novelTitleDisplay.textContent = currentNovel.title;
        chapterTitleDisplay.textContent = chapter.title;
        
        // Convert the content string (using \n for new paragraphs) into paragraph HTML elements
        const contentHTML = chapter.content.split('\n').map(p => `<p>${p}</p>`).join('');
        novelContentDisplay.innerHTML = contentHTML;

        // Scroll to the top of the reading area for the new chapter
        novelContentDisplay.scrollTo(0, 0); 
        
        updateControls();
    }

    function updateControls() {
        if (!currentNovel) {
            prevChapterBtn.disabled = true;
            nextChapterBtn.disabled = true;
            chapterInfoDisplay.textContent = "Chapter 0 of 0";
            return;
        }

        const totalChapters = currentNovel.chapters.length;

        prevChapterBtn.disabled = (currentChapterIndex === 0);
        nextChapterBtn.disabled = (currentChapterIndex === totalChapters - 1);
        
        chapterInfoDisplay.textContent = `Chapter ${currentChapterIndex + 1} of ${totalChapters}`;
    }
    
    // --- Navigation Handlers ---
    
    function navigateChapter(direction) {
        if (!currentNovel) return;
        
        if (direction === 'prev' && currentChapterIndex > 0) {
            currentChapterIndex--;
        } else if (direction === 'next' && currentChapterIndex < currentNovel.chapters.length - 1) {
            currentChapterIndex++;
        }
        updateReadingArea();
    }

    // --- Event Listeners ---
    
    // Dropdown still works for quick switching
    novelListSelect.addEventListener('change', (e) => {
        loadNovel(e.target.value);
        showReadingArea();
    });

    // Search events
    if (searchBtn) searchBtn.addEventListener('click', () => {
        const q = searchInput.value.trim();
        if (!q) return;
        searchOpenLibrary(q, 1);
    });
    if (searchInput) searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const q = searchInput.value.trim();
            if (!q) return;
            searchOpenLibrary(q, 1);
        }
    });
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => {
        searchOpenLibrary(currentQuery, searchPage + 1);
    });

    prevChapterBtn.addEventListener('click', () => navigateChapter('prev'));
    nextChapterBtn.addEventListener('click', () => navigateChapter('next'));

    // Execute initialization
    initializeNovelLibrary();
    loadNovel(''); // Load the initial placeholder state
});