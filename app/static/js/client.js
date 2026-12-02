// Global state
let scrollend = false;
let loading = false;
let currentPage = 0;

// Use existing editing variable if it exists, otherwise don't declare it
// This avoids conflicts with other scripts
if (typeof editing === "undefined") {
	window.editing = false;
}

// Utility functions
function isMobile() {
	const mobileRegex =
		/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|ipad|iris|kindle|Android|Silk|lge |maemo|midp|mmp|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i;
	const mobilePrefixRegex =
		/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i;
	return (
		mobileRegex.test(navigator.userAgent) ||
		mobilePrefixRegex.test(navigator.userAgent.substr(0, 4))
	);
}

function isBot() {
	// Comprehensive bot detection - includes search engines, AI crawlers, social previews, etc.
	const botPatterns = [
		// Major search engines
		'googlebot', 'bingbot', 'yandexbot', 'baiduspider', 'duckduckbot', 'slurp', 'sogou',
		// AI/LLM crawlers
		'gptbot', 'chatgpt', 'claude-web', 'anthropic', 'ccbot', 'perplexitybot', 'cohere-ai',
		// SEO tools
		'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'rogerbot', 'screaming frog',
		// Social media previews
		'facebookexternalhit', 'twitterbot', 'linkedinbot', 'slackbot', 'telegrambot', 'whatsapp', 'discordbot',
		// Archive/research
		'ia_archiver', 'archive.org_bot', 'heritrix',
		// Generic patterns
		'bot', 'spider', 'crawl', 'wget', 'curl', 'python-urllib', 'python-requests', 'libwww',
		'httpunit', 'nutch', 'phpcrawl', 'httrack', 'java/', 'perl', 'ruby',
		// Other known bots
		'applebot', 'bytespider', 'petalbot', '360spider', 'seznambot', 'exabot',
		'gigablast', 'teoma', 'blexbot', 'linkdex', 'msnbot'
	];
	const pattern = new RegExp(botPatterns.join('|'), 'i');
	return pattern.test(navigator.userAgent);
}

// Image Gallery class
class ImageGallery {
	constructor() {
		this.modalContainer = null;
		this.currentIndex = 0;
		this.images = [];
		this.initModal();
	}

	initModal() {
		// Remove any existing modal containers first
		const existingModal = document.querySelector(".image-modal");
		if (existingModal) {
			existingModal.remove();
		}

		this.modalContainer = document.createElement("div");
		this.modalContainer.className = "image-modal";
		this.modalContainer.style.cssText = `
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            z-index: 100002;
            justify-content: center;
            align-items: center;
        `;

		// Add navigation buttons
		const prevButton = document.createElement("button");
		prevButton.textContent = "←";
		prevButton.className = "gallery-nav prev";
		prevButton.onclick = () => this.navigate(-1);

		const nextButton = document.createElement("button");
		nextButton.textContent = "→";
		nextButton.className = "gallery-nav next";
		nextButton.onclick = () => this.navigate(1);

		const closeButton = document.createElement("button");
		closeButton.textContent = "×";
		closeButton.className = "gallery-close";
		closeButton.onclick = () => this.hide();

		this.modalContainer.appendChild(prevButton);
		this.modalContainer.appendChild(nextButton);
		this.modalContainer.appendChild(closeButton);

		const imageContainer = document.createElement("div");
		imageContainer.className = "gallery-image-container";

		// Prevent clicks on the image from closing the gallery
		imageContainer.addEventListener("click", (e) => {
			if (e.target.tagName === "IMG") {
				e.stopPropagation();
			}
		});

		this.modalContainer.appendChild(imageContainer);

		// Close when clicking anywhere in the modal except the image or navigation
		this.modalContainer.addEventListener("click", (e) => {
			if (
				e.target.tagName !== "IMG" &&
				!e.target.classList.contains("gallery-nav") &&
				!e.target.classList.contains("gallery-close")
			) {
				this.hide();
			}
		});

		document.body.appendChild(this.modalContainer);

		// Add keyboard navigation
		document.addEventListener("keydown", (e) => {
			if (this.modalContainer.style.display === "flex") {
				if (e.key === "ArrowLeft") this.navigate(-1);
				if (e.key === "ArrowRight") this.navigate(1);
				if (e.key === "Escape") this.hide();
			}
		});
	}

	show(images, startIndex = 0) {
		if (editing) return;
		this.images = images;
		this.currentIndex = startIndex;
		this.updateImage();
		this.modalContainer.style.display = "flex";
	}

	hide() {
		this.modalContainer.style.display = "none";
		// Clean up the container's contents
		const imageContainer = this.modalContainer.querySelector(
			".gallery-image-container"
		);
		if (imageContainer) {
			imageContainer.innerHTML = "";
		}
	}

	navigate(direction) {
		this.currentIndex =
			(this.currentIndex + direction + this.images.length) % this.images.length;
		this.updateImage();
	}

	updateImage() {
		const container = this.modalContainer.querySelector(
			".gallery-image-container"
		);
		container.innerHTML = "";
		const img = document.createElement("img");
		img.src = this.images[this.currentIndex];
		img.style.cssText =
			"max-width: 90%; max-height: 90vh; object-fit: contain;";
		container.appendChild(img);
	}
}

// Gallery will be initialized after DOM is ready
let gallery;

function getRelativeTimeString(date) {
	const now = new Date();
	const diff = now - new Date(date);
	const seconds = Math.floor(diff / 1000);
	const minutes = Math.floor(seconds / 60);
	const hours = Math.floor(minutes / 60);
	const days = Math.floor(hours / 24);
	const months = Math.floor(days / 30);
	const years = Math.floor(days / 365);

	if (seconds < 60) return "just now";
	if (minutes === 1) return "a minute ago";
	if (minutes < 60) return `${minutes} minutes ago`;
	if (hours === 1) return "an hour ago";
	if (hours < 24) return `${hours} hours ago`;
	if (days === 1) return "a day ago";
	if (days < 30) return `${days} days ago`;
	if (months === 1) return "a month ago";
	if (months < 12) return `${months} months ago`;
	if (years === 1) return "a year ago";
	return `${years} years ago`;
}

function formatDate() {
	// Check if we're on a detail page (single post view)
	const isDetailPage = window.location.pathname.startsWith('/p/');
	
	if (!isBot()) {
		document.querySelectorAll(".post_date_title").forEach((el) => {
			el.style.display = "none";
		});
	}

	document
		.querySelectorAll(".dt-published:not([data-formatted])")
		.forEach((dateElem) => {
			const date = dateElem.getAttribute("datetime");
			if (!date) return;
			
			const dateObj = new Date(date);
			
			if (isDetailPage) {
				// On detail pages, show full date
				const fullDate = dateObj.toLocaleDateString('en-US', {
					weekday: 'long',
					year: 'numeric',
					month: 'long',
					day: 'numeric'
				});
				dateElem.textContent = fullDate;
			} else {
				// On list pages, show relative time
				const formatted = getRelativeTimeString(date);
				dateElem.textContent = formatted;
				
				// Add absolute date as title for hover tooltip
				const absoluteDate = dateObj.toLocaleString('en-US', {
					year: 'numeric',
					month: 'short',
					day: 'numeric',
					hour: '2-digit',
					minute: '2-digit'
				});
				dateElem.setAttribute("title", absoluteDate);
			}
			
			dateElem.setAttribute("data-formatted", "true");
		});
}

function formatContentHeight(element) {
	if (
		!element.classList.contains("content_shortend") &&
		!element.classList.contains("content_open")
	) {
		element.classList.add("content_open");
		
		// Check and apply collapse based on current state
		applyCollapseIfNeeded(element);
		
		// Use ResizeObserver to catch ANY height changes (images loading, flow-embeds 
		// rendering, lazy content, iframes, videos, etc.) - more robust than specific listeners
		if (typeof ResizeObserver !== 'undefined') {
			let lastHeight = element.offsetHeight;
			const resizeObserver = new ResizeObserver((entries) => {
				for (const entry of entries) {
					const newHeight = entry.contentRect.height;
					// Only re-check if height increased significantly (avoid minor fluctuations)
					if (newHeight > lastHeight + 50) {
						lastHeight = newHeight;
						applyCollapseIfNeeded(element);
					}
				}
			});
			
			resizeObserver.observe(element);
			
			// Disconnect after 15 seconds - by then all content should be loaded
			// Also disconnect if collapse was applied (no need to keep watching)
			const cleanup = () => {
				resizeObserver.disconnect();
			};
			
			setTimeout(cleanup, 15000);
			
			// Store cleanup function so we can disconnect when collapse is applied
			element._resizeCleanup = cleanup;
		} else {
			// Fallback for older browsers: use image load events
			const images = element.querySelectorAll("img");
			images.forEach(img => {
				if (!img.complete) {
					img.addEventListener("load", () => {
						applyCollapseIfNeeded(element);
					}, { once: true });
				}
			});
		}
	}
}

// Helper function to apply collapse if element exceeds height threshold
function applyCollapseIfNeeded(element) {
	// Skip if already collapsed
	if (element.classList.contains("content_shortend")) return;
	
	const images = element.querySelectorAll("img");
	const flowEmbeds = element.querySelectorAll("flow-embed");
	
	// Also count flow-embeds as "heavy" content that warrants collapse
	const hasHeavyContent = flowEmbeds.length > 3;
	
	if (element.offsetHeight > 740 || images.length > 10 || hasHeavyContent) {
		element.classList.add("content_shortend");
		const initialHeight = element.offsetHeight + "px";
		
		// Clean up ResizeObserver since we've applied the collapse
		if (element._resizeCleanup) {
			element._resizeCleanup();
			delete element._resizeCleanup;
		}
		element.style.height = initialHeight;

		const showmore = document.createElement("div");
		showmore.className = "showmore";
		element.parentNode.insertBefore(showmore, element);

		const btnShowmore = document.createElement("div");
		btnShowmore.className = "btn_showmore";
		btnShowmore.textContent = "Read More ▼";
		element.parentNode.insertBefore(btnShowmore, element.nextSibling);

		const expandContent = () => {
			const fadeSpeed = 250;
			element.style.height = "auto";
			const fullHeight = element.offsetHeight;
			element.style.height = initialHeight;

			let duration = (fullHeight - parseInt(initialHeight)) / 10;
			duration = Math.min(duration, 150);
			duration += fadeSpeed;

			showmore.style.transition = `opacity ${fadeSpeed}ms`;
			showmore.style.opacity = "0";
			btnShowmore.style.transition = `opacity ${fadeSpeed}ms`;
			btnShowmore.style.opacity = "0";

			element.style.transition = `height ${duration}ms`;
			element.style.height = fullHeight + "px";

			setTimeout(() => {
				showmore.remove();
				btnShowmore.remove();
				element.style.height = "auto";
				element.style.transition = "";
				element.classList.remove("content_shortend");

				// Re-run formatMedia to ensure all images have proper handlers
				formatMedia();

				const thispage = element.parentNode
					.querySelector(".post_date")
					.getAttribute("href");
				const thispagetitle = element.parentNode.querySelector(
					".post_date_title .post_date"
				).textContent;
				
				// Only use analytics if _paq is defined
				if (typeof _paq !== 'undefined') {
					_paq.push(["trackEvent", "postopen", thispage]);
					// Check if href is already absolute URL (static site) or relative (dev)
					const url = thispage.startsWith('http') ? thispage : window.location.origin + thispage;
					_paq.push(["setDocumentTitle", thispagetitle]);
					_paq.push(["setCustomUrl", url]);
					_paq.push(["trackPageView"]);
				}
			}, duration);
		};

		showmore.addEventListener("click", expandContent);
		btnShowmore.addEventListener("click", expandContent);
	}
}

function formatContent() {
	document.querySelectorAll(".content_main").forEach((element) => {
		formatContentHeight(element);
		element.querySelectorAll('a[href*="/tag/"]').forEach((link) => {
			if (link.textContent.startsWith("#")) {
				link.classList.add("hashtag-link");
			}
		});
	});

	if (window.location.pathname.startsWith("/p/") || window.location.pathname.includes("/p/")) {
		document.querySelectorAll('.e-content a[href*="/tag/"]').forEach((link) => {
			if (link.textContent.startsWith("#")) {
				link.classList.add("hashtag-link");
			}
		});
	}

	initTagSearch();
}

function initTagSearch() {
	const searchInput = document.getElementById("tagSearch");
	if (!searchInput) return; // Exit if we're not on the tags page

	const tagElements = document.querySelectorAll(".tag_container");

	function filterTags(searchTerm) {
		searchTerm = searchTerm.toLowerCase().trim();

		tagElements.forEach((tag) => {
			const tagName = tag.getAttribute("data-tag-name").toLowerCase();
			if (searchTerm === "") {
				tag.style.display = ""; // Show everything when search is empty
			} else {
				tag.style.display = tagName.includes(searchTerm) ? "" : "none";
			}
		});
	}

	// Add input event listener with debounce for better performance
	let debounceTimeout;
	searchInput.addEventListener("input", (e) => {
		clearTimeout(debounceTimeout);
		debounceTimeout = setTimeout(() => {
			filterTags(e.target.value);
		}, 150); // 150ms delay
	});
}

function formatMedia() {
	// Get all images that haven't been initialized
	const contentImages = document.querySelectorAll(
		".e-content img:not([data-gallery-initialized])"
	);

	contentImages.forEach((img) => {
		// Mark as initialized
		img.setAttribute("data-gallery-initialized", "true");

		// Add click listener
		img.addEventListener("click", (e) => {
			// If in edit mode, do not interfere
			if (editing) return;

			e.preventDefault();
			e.stopPropagation();

			// First handle expansion if needed
			const contentMain = img.closest(".content_main");
			if (
				contentMain?.classList.contains("content_shortend") &&
				contentMain.expandContent
			) {
				contentMain.expandContent(true); // true indicates it's from an image click
			}

			// Then show gallery
			const allImages = Array.from(
				document.querySelectorAll(".e-content img")
			).map((img) => img.src);
			const clickedIndex = Array.from(
				document.querySelectorAll(".e-content img")
			).indexOf(img);
			gallery.show(allImages, clickedIndex);
		});
	});
}

async function loadPageFromURL(url) {
	const timeItTookToLoadPage = Date.now();
	const loadingElement = document.getElementById("loading");

	try {
		const response = await fetch(url);
		const html = await response.text();

		if (html) {
			// Analytics - only if _paq is defined
			if (typeof _paq !== 'undefined') {
				_paq.push(["setDocumentTitle", url]);
				_paq.push(["setCustomUrl", url]);
				_paq.push(["setGenerationTimeMs", Date.now() - timeItTookToLoadPage]);
				_paq.push(["trackPageView"]);
			}

			// Parse HTML and append content
			const parser = new DOMParser();
			const doc = parser.parseFromString(html, "text/html");
			const posts = doc.querySelectorAll(".h-entry");
			const postsContainer = document.getElementById("posts");

			// First append all posts
			posts.forEach((post) => {
				postsContainer.appendChild(post);
			});

			if (loadingElement) {
				loadingElement.style.display = "none";
			}

			// Update pagination
			const newPagination = doc.querySelector("#pagination_previous");
			if (newPagination) {
				const newPage = parseInt(newPagination.getAttribute("data-num"));
				if (!isNaN(newPage)) {
					currentPage = newPage;
				}
			} else {
				scrollend = true;
			}

			// Format content before media to set up the initial state
			formatDate();
			formatContent();

			// Initialize media last
			formatMedia();

			// Call additional formatting functions if they exist
			if (typeof repost === "function") repost();
			if (typeof editpost === "function") editpost();
			
			// Initialize flow-embeds in newly loaded content
			initFlowEmbeds();

			loading = false;
		} else {
			if (loadingElement) {
				loadingElement.style.display = "none";
			}
			scrollend = true;
			loading = false;
		}
	} catch (error) {
		console.error("Failed to load page:", error);
		if (loadingElement) {
			loadingElement.style.display = "none";
		}
		loading = false;
	}
}

function loadPage() {
	const paginationPrevious = document.getElementById("pagination_previous");
	const loadingElement = document.getElementById("loading");

	if (!paginationPrevious || currentPage < 0) {
		scrollend = true;
		return;
	}

	if (!scrollend && loadingElement) {
		loadingElement.style.display = "block";
	}

	if (!loading && !scrollend) {
		loading = true;

		// Get site path prefix to construct correct URLs
		const siteElement = document.getElementById('site');
		let pathPrefix = '';
		if (siteElement && siteElement.dataset.sitePathPrefix) {
			pathPrefix = siteElement.dataset.sitePathPrefix;
			// Remove trailing slash if present
			if (pathPrefix.endsWith('/')) {
				pathPrefix = pathPrefix.slice(0, -1);
			}
		}

		// Build URL based on context
		let url;
		const urlParams = new URLSearchParams(window.location.search);

		if (window.location.href.includes("/tag/")) {
			const tag = window.location.pathname.split("/tag/")[1].replace("/", "");
			url = `${pathPrefix}/archive/tag/${tag}_${currentPage}.html`;
		} else if (window.location.href.includes("draft")) {
			url = `${pathPrefix}/archive/draft/${currentPage}.html`;
		} else if (window.location.pathname.startsWith("/search") || window.location.pathname.includes("/search")) {
			// Handle search pages - preserve the search query
			const searchQuery = urlParams.get("q");
			url = `${pathPrefix}/archive/search/${currentPage}?q=${encodeURIComponent(
				searchQuery
			)}`;
		} else {
			url = `${pathPrefix}/archive/${currentPage}.html`;
		}

		loadPageFromURL(url);
	}
}

function infiniteScroll() {
	// Don't scroll on archive pages
	if (window.location.pathname.startsWith("/archive/")) {
		return;
	}

	// Get initial page number
	const paginationPrevious = document.getElementById("pagination_previous");
	if (paginationPrevious) {
		currentPage = parseInt(paginationPrevious.getAttribute("data-num"));
	}

	const paginationContainer = document.getElementById("pagination_container");
	if (paginationContainer) {
		paginationContainer.style.display = "none";

		// Load more results if initial page has few results
		if (document.querySelectorAll(".h-entry").length < 10) {
			loadPage();
		}
	}

	// Mobile gets larger threshold and longer debounce for stability
	const mobile = isMobile();
	const threshold = mobile ? 1500 : 1000; // Trigger earlier on mobile to feel smoother
	const debounceMs = mobile ? 250 : 150;  // Longer debounce on mobile to reduce load

	// Add scroll handler with debounce - passive: true for better INP
	let scrollTimeout;
	window.addEventListener("scroll", () => {
		clearTimeout(scrollTimeout);
		scrollTimeout = setTimeout(() => {
			const scrollPosition = window.innerHeight + window.scrollY;
			const totalHeight = document.documentElement.scrollHeight;

			if (scrollPosition >= totalHeight - threshold) {
				loadPage();
			}
		}, debounceMs);
	}, { passive: true });
}

// Add necessary styles for the image gallery
const galleryStyles = document.createElement("style");
galleryStyles.textContent = `
    .gallery-nav {
        position: fixed;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border: none;
        padding: 20px;
        cursor: pointer;
        font-size: 24px;
        z-index: 100001;
    }
    .gallery-nav.prev { left: 20px; }
    .gallery-nav.next { right: 20px; }
    .gallery-close {
        position: fixed;
        top: 20px;
        right: 20px;
        background: none;
        border: none;
        color: white;
        font-size: 40px;
        cursor: pointer;
        z-index: 100001;
    }
    .gallery-image-container {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
    }
    /* Hide showmore overlay when image gallery is visible */
    .image-modal[style*="display: flex"] ~ .showmore {
        display: none !important;
    }
`;
document.head.appendChild(galleryStyles);

// Lazy load MathJax only when math content is detected
function lazyLoadMathJax() {
	// Check if page contains LaTeX math notation - use lightweight selector check first
	// Only check text content if we find potential math containers
	const potentialMathContainers = document.querySelectorAll('.e-content, .content_main, article');
	if (potentialMathContainers.length === 0) return;
	
	// Check only the text content (much lighter than innerHTML regex)
	let hasMath = false;
	for (const container of potentialMathContainers) {
		const text = container.textContent;
		if (text.includes('\\(') || text.includes('\\[') || text.includes('$$') || /\$[^$]+\$/.test(text)) {
			hasMath = true;
			break;
		}
	}
	
	if (hasMath && !window.MathJax) {
		console.log('Math content detected, loading MathJax...');
		
		// Configure MathJax before loading
		window.MathJax = {
			tex: {
				inlineMath: [['\\(', '\\)'], ['$', '$']],
				displayMath: [['\\[', '\\]'], ['$$', '$$']]
			},
			startup: {
				ready: () => {
					console.log('MathJax loaded and ready');
					MathJax.startup.defaultReady();
				}
			}
		};
		
		// Get site path prefix
		const siteElement = document.getElementById('site');
		let pathPrefix = '';
		if (siteElement && siteElement.dataset.sitePathPrefix) {
			pathPrefix = siteElement.dataset.sitePathPrefix.replace(/\/$/, '');
		}
		
		// Load MathJax script
		const script = document.createElement('script');
		script.src = `${pathPrefix}/static/js/vendor/mathjax/es5/tex-mml-chtml.js`;
		script.async = true;
		document.head.appendChild(script);
	}
}

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
	// Initialize gallery first
	gallery = new ImageGallery();

	// Smart sticky header: natural scroll at top, then hide/show on direction
	const header = document.getElementById("top-container");
	if (header) {
		let lastScrollY = 0;
		let headerHeight = header.offsetHeight;
		const scrollDelta = 10;
		let inNaturalZone = true;
		let returningToTop = false;
		
		window.addEventListener("scroll", () => {
			const currentScrollY = window.scrollY;
			
			// In the natural zone (near top of page)
			if (currentScrollY <= headerHeight) {
				
				// Coming back from smart sticky with header visible?
				if (!inNaturalZone && !header.classList.contains("header-hidden")) {
					returningToTop = true;
				}
				
				// If returning to top, wait until we're actually at the top
				if (returningToTop) {
					if (currentScrollY < 5) {
						// At the top - reset everything cleanly
						returningToTop = false;
						header.classList.remove("scrolled", "header-hidden", "header-animate");
						header.style.transform = "";
					}
					// Keep header as-is while returning
					inNaturalZone = true;
					lastScrollY = currentScrollY;
					return;
				}
				
				// Normal natural scroll - header moves with content
				header.classList.remove("scrolled", "header-hidden", "header-animate");
				header.style.transform = `translateY(-${currentScrollY}px)`;
				lastScrollY = currentScrollY;
				inNaturalZone = true;
				return;
			}
			
			// Just exited natural zone - ensure header is hidden, no animation yet
			if (inNaturalZone) {
				header.style.transform = "";
				header.classList.add("header-hidden");
				header.classList.add("scrolled");
				// Enable animations after a tick
				requestAnimationFrame(() => {
					header.classList.add("header-animate");
				});
				inNaturalZone = false;
				lastScrollY = currentScrollY;
				return;
			}
			
			// Past header height - smart sticky behavior with animations
			const scrollDiff = currentScrollY - lastScrollY;
			
			if (scrollDiff > scrollDelta) {
				// Scrolling down - hide header
				header.classList.add("header-hidden");
				lastScrollY = currentScrollY;
			} else if (scrollDiff < -scrollDelta) {
				// Scrolling up - show header
				header.classList.remove("header-hidden");
				lastScrollY = currentScrollY;
			}
		}, { passive: true });
	}

	const loadingElement = document.getElementById("loading");
	if (loadingElement) {
		loadingElement.style.display = "none";
	}

	formatDate();

	// Enable infinite scroll for all devices, but not for bots
	if (!isBot()) {
		infiniteScroll();
	}

	formatMedia();
	setTimeout(formatContent, 200);

	initTagSearch();
	
	// Lazy load MathJax if needed
	lazyLoadMathJax();
});

// Analytics setup
function loadAnalyticsScript() {
	// Get site path prefix
	const siteElement = document.getElementById('site');
	let pathPrefix = '';
	if (siteElement && siteElement.dataset.sitePathPrefix) {
		pathPrefix = siteElement.dataset.sitePathPrefix;
		// Remove trailing slash if present
		if (pathPrefix.endsWith('/')) {
			pathPrefix = pathPrefix.slice(0, -1);
		}
	}

	// Create global _paq array if not exists
	window._paq = window._paq || [];
	
	const script = document.createElement("script");
	script.src = `${pathPrefix}/static/js/analytics.js`; // Include the path prefix
	script.type = "text/javascript";
	script.async = true;
	document.head.appendChild(script);
}

// Call the function to load the analytics script
loadAnalyticsScript();

// ============================================
// Flow Embed - Render <flow-embed> as quote cards
// Uses IntersectionObserver for lazy loading (better INP)
// ============================================
let flowEmbedObserver = null;

function initFlowEmbeds() {
	const embeds = document.querySelectorAll('flow-embed:not([data-initialized])');
	if (embeds.length === 0) return;
	
	// Use IntersectionObserver for lazy loading - only fetch when visible
	if (!flowEmbedObserver && 'IntersectionObserver' in window) {
		flowEmbedObserver = new IntersectionObserver((entries) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					const embed = entry.target;
					flowEmbedObserver.unobserve(embed);
					loadFlowEmbed(embed);
				}
			});
		}, { rootMargin: '200px' }); // Start loading 200px before visible
	}
	
	embeds.forEach(embed => {
		embed.setAttribute('data-initialized', 'true');
		
		const url = embed.getAttribute('url');
		if (!url) {
			embed.innerHTML = '<span class="flow-embed-error">Missing URL</span>';
			return;
		}
		
		// Show loading state
		embed.innerHTML = '<div class="flow-embed-loading">Loading...</div>';
		
		// Use IntersectionObserver if available, otherwise load immediately
		if (flowEmbedObserver) {
			flowEmbedObserver.observe(embed);
		} else {
			loadFlowEmbed(embed);
		}
	});
}

function loadFlowEmbed(embed) {
	const url = embed.getAttribute('url');
	if (!url) return;
	fetchAndRenderEmbed(embed, url);
}

async function fetchAndRenderEmbed(embed, url) {
	try {
		// Extract the page path from URL for fetching
		// URL might be full (https://samim.io/p/slug/) or relative (/p/slug/)
		let fetchUrl = url;
		
		// If we're on localhost/dev, convert absolute URLs to relative for same-origin fetch
		const currentOrigin = window.location.origin;
		const urlObj = new URL(url, currentOrigin);
		
		// Extract just the path for fetching (works on any origin)
		if (urlObj.pathname.startsWith('/p/')) {
			fetchUrl = urlObj.pathname;
		}
		
		const response = await fetch(fetchUrl);
		
		if (!response.ok) {
			throw new Error(`Failed to fetch: ${response.status}`);
		}
		
		const html = await response.text();
		const parser = new DOMParser();
		const doc = parser.parseFromString(html, 'text/html');
		
		// Extract content from the page
		const entry = doc.querySelector('.h-entry');
		let title = doc.querySelector('title')?.textContent?.trim() || 
		              doc.querySelector('.post_date_title')?.textContent?.trim() ||
		              'Untitled';
		// Strip site name suffix from title (e.g., "Post Title - SiteName" -> "Post Title")
		// Get site name from meta tag, falling back to extracting from current page title
		const siteName = document.querySelector('meta[name="site-name"]')?.content || 
		                 document.title.split(' - ').pop();
		if (siteName) {
			const suffixPattern = new RegExp(`\\s*-\\s*${siteName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
			title = title.replace(suffixPattern, '');
		}
		const dateElem = doc.querySelector('.dt-published');
		const date = dateElem?.getAttribute('datetime') || '';
		const formattedDate = date ? getRelativeTimeString(date) : '';
		
		// Get excerpt from content
		const contentElem = doc.querySelector('.e-content');
		let excerpt = '';
		if (contentElem) {
			// Strip HTML and get first ~140 chars
			const textContent = contentElem.textContent?.trim() || '';
			excerpt = textContent.substring(0, 140);
			if (textContent.length > 140) excerpt += '...';
		}
		
		// Get first image if available
		const firstImage = doc.querySelector('.e-content img');
		const imageUrl = firstImage?.src || '';
		
		// Get domain for display
		const domain = new URL(url, window.location.origin).hostname;
		
		// Build the card HTML
		const hasImage = imageUrl && !imageUrl.startsWith('data:');
		const cardClass = hasImage ? 'flow-embed-card' : 'flow-embed-card no-image';
		
		embed.innerHTML = `
			<a href="${url}" class="${cardClass}" target="_blank" rel="noopener">
				<div class="flow-embed-card-inner">
					${hasImage ? `
						<div class="flow-embed-image">
							<img src="${imageUrl}" alt="" loading="lazy">
						</div>
					` : ''}
					<div class="flow-embed-content">
						<div class="flow-embed-meta">
							<span class="flow-embed-domain">${domain}</span>
							${formattedDate ? `<span class="flow-embed-date">${formattedDate}</span>` : ''}
						</div>
						<div class="flow-embed-title">${escapeHtml(title)}</div>
						${excerpt ? `<div class="flow-embed-excerpt">${escapeHtml(excerpt)}</div>` : ''}
					</div>
				</div>
			</a>
		`;
		
	} catch (error) {
		console.error('Flow embed error:', error);
		// Show error state with fallback link
		embed.innerHTML = `<a href="${url}" class="flow-embed-error" target="_blank" rel="noopener">
			⚠️ Could not load preview: ${url}
		</a>`;
	}
}

function escapeHtml(text) {
	const div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}

// Run on page load and after dynamic content loads
// Deferred to avoid blocking INP
document.addEventListener('DOMContentLoaded', () => {
	// Defer flow-embed init to not block user interactions
	if ('requestIdleCallback' in window) {
		requestIdleCallback(() => initFlowEmbeds(), { timeout: 1000 });
	} else {
		setTimeout(initFlowEmbeds, 50);
	}
});

// Also expose globally so it can be called after content changes
window.initFlowEmbeds = initFlowEmbeds;

// ============================================
// Content Discovery - "More in [Tag]" + "Newest Stories"
// ============================================
function initContentDiscovery() {
	const discoveryContainer = document.getElementById('content-discovery');
	if (!discoveryContainer) return;
	
	const currentPath = discoveryContainer.dataset.currentPath;
	
	// Extract tags from JSON-LD on the page (search all JSON-LD scripts for one with keywords)
	const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
	let tags = [];
	for (const script of jsonLdScripts) {
		try {
			const jsonLd = JSON.parse(script.textContent);
			if (jsonLd.keywords) {
				tags = jsonLd.keywords.split(', ').filter(t => t.trim());
				break; // Found keywords, stop searching
			}
		} catch (e) {
			// Skip invalid JSON-LD scripts
		}
	}
	
	// Fetch RSS for top stories first
	const rssPromise = fetch('/rss.xml')
		.then(r => r.ok ? r.text() : null)
		.then(xml => xml ? parseRSS(xml, currentPath) : [])
		.catch(() => []);
	
	// Fetch tag pages with pagination support
	const tagsToFetch = tags.slice(0, 3);
	const tagPostsPromise = fetchTagPostsWithPagination(tagsToFetch, currentPath, 6);
	
	Promise.all([rssPromise, tagPostsPromise]).then(([topStories, tagPosts]) => {
		// Build mixed "More in Tags" section
		const mixedPosts = getMixedTagPosts(tagPosts, 6);
		
		// Render the discovery section
		renderDiscovery(discoveryContainer, tags, mixedPosts, topStories);
	});
}

// Fetch posts from tag pages, auto-paginating until we have enough
async function fetchTagPostsWithPagination(tags, excludePath, minPostsPerTag) {
	const tagPosts = new Map();
	
	for (const tag of tags) {
		const posts = [];
		const seenHrefs = new Set();
		let page = -1; // -1 means main tag page, 0+ means archive pages
		const maxPages = 3; // Don't fetch more than 3 pages per tag
		
		while (posts.length < minPostsPerTag && page < maxPages) {
			let url;
			if (page === -1) {
				url = `/tag/${encodeURIComponent(tag)}/`;
			} else {
				url = `/archive/tag/${encodeURIComponent(tag)}_${page}.html`;
			}
			
			try {
				const response = await fetch(url);
				if (!response.ok) break;
				
				const html = await response.text();
				const pagePosts = parseTagPage(html, excludePath);
				
				// Add unique posts
				let addedAny = false;
				for (const post of pagePosts) {
					if (!seenHrefs.has(post.href)) {
						seenHrefs.add(post.href);
						posts.push(post);
						addedAny = true;
					}
				}
				
				// If no new posts found, stop pagination
				if (!addedAny && page >= 0) break;
				
			} catch (e) {
				break;
			}
			
			page++;
		}
		
		if (posts.length > 0) {
			tagPosts.set(tag, posts);
		}
	}
	
	return tagPosts;
}

function parseTagPage(html, excludePath) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(html, 'text/html');
	const posts = [];
	
	doc.querySelectorAll('.h-entry').forEach(entry => {
		const titleLink = entry.querySelector('.post_date_title a');
		const dateElem = entry.querySelector('.dt-published');
		const contentElem = entry.querySelector('.e-content');
		const firstImg = entry.querySelector('.e-content img');
		
		if (!titleLink) return;
		
		const href = titleLink.getAttribute('href');
		// Skip current post
		if (href && href.includes(excludePath)) return;
		
		const title = titleLink.textContent?.trim() || 'Untitled';
		const date = dateElem?.getAttribute('datetime') || '';
		const imageUrl = firstImg?.src || '';
		
		posts.push({ title, href, date, imageUrl });
	});
	
	return posts;
}

function parseRSS(xml, excludePath) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(xml, 'text/xml');
	const posts = [];
	
	doc.querySelectorAll('item').forEach(item => {
		const title = item.querySelector('title')?.textContent || 'Untitled';
		const link = item.querySelector('link')?.textContent || '';
		const pubDate = item.querySelector('pubDate')?.textContent || '';
		
		// Skip current post
		if (link && link.includes(excludePath)) return;
		
		posts.push({ 
			title, 
			href: link, 
			date: pubDate ? new Date(pubDate).toISOString() : ''
		});
	});
	
	return posts.slice(0, 6); // Top 6 stories
}

// Fisher-Yates shuffle
function shuffleArray(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}

function getMixedTagPosts(tagPosts, maxPosts) {
	// Collect all posts from all tags
	const allPosts = [];
	const usedHrefs = new Set();
	
	for (const [tag, posts] of tagPosts.entries()) {
		for (const post of posts) {
			if (!usedHrefs.has(post.href)) {
				usedHrefs.add(post.href);
				allPosts.push({ ...post, tag });
			}
		}
	}
	
	// Shuffle for variety on each page load
	shuffleArray(allPosts);
	
	return allPosts.slice(0, maxPosts);
}

function renderDiscovery(container, tags, tagPosts, topStories) {
	// If nothing to show, hide container
	if (tagPosts.length === 0 && topStories.length === 0) {
		container.style.display = 'none';
		return;
	}
	
	let html = '<div class="discovery-wrapper">';
	
	// "More in Tags" section
	if (tagPosts.length > 0) {
		// Build title showing tags - use original tags from the page
		const allTags = tags.length > 0 ? tags : [...new Set(tagPosts.map(p => p.tag))];
		let tagDisplay;
		if (allTags.length === 1) {
			tagDisplay = `#${allTags[0]}`;
		} else if (allTags.length === 2) {
			tagDisplay = `#${allTags[0]} & #${allTags[1]}`;
		} else {
			// 3+ tags: show first 2, then "+ N more"
			const remaining = allTags.length - 2;
			tagDisplay = `#${allTags[0]}, #${allTags[1]} & ${remaining} more`;
		}
		
		html += `
			<div class="discovery-section discovery-tags">
				<h3 class="discovery-heading">More in ${tagDisplay}</h3>
				<div class="discovery-grid">
		`;
		
		tagPosts.forEach(post => {
			const hasImage = post.imageUrl && !post.imageUrl.startsWith('data:');
			html += `
				<a href="${post.href}" class="discovery-card ${hasImage ? '' : 'no-image'}">
					<div class="discovery-card-image">
						${hasImage ? `<img src="${post.imageUrl}" alt="" loading="lazy">` : '<div class="discovery-card-placeholder"></div>'}
					</div>
					<div class="discovery-card-title">${escapeHtml(post.title)}</div>
				</a>
			`;
		});
		
		html += `
				</div>
			</div>
		`;
	}
	
	// "Newest Stories" section
	if (topStories.length > 0) {
		html += `
			<div class="discovery-section discovery-top">
				<h3 class="discovery-heading">Newest Stories</h3>
				<ul class="discovery-list">
		`;
		
		topStories.forEach(story => {
			const timeAgo = story.date ? getRelativeTimeString(story.date) : '';
			html += `
				<li class="discovery-list-item">
					<a href="${story.href}">
						${timeAgo ? `<span class="discovery-date">${timeAgo}</span>` : ''}
						${escapeHtml(story.title)}
					</a>
				</li>
			`;
		});
		
		html += `
				</ul>
			</div>
		`;
	}
	
	html += '</div>';
	container.innerHTML = html;
}

// Initialize content discovery after main content is interactive
// Using requestIdleCallback to avoid blocking INP (Interaction to Next Paint)
document.addEventListener('DOMContentLoaded', () => {
	// Defer heavy content discovery to not block user interactions
	const deferredInit = () => {
		// Use IntersectionObserver to only load when section is near viewport
		const discoveryContainer = document.getElementById('content-discovery');
		if (!discoveryContainer) return;
		
		if ('IntersectionObserver' in window) {
			const observer = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting) {
					observer.disconnect();
					initContentDiscovery();
				}
			}, { rootMargin: '400px' }); // Start loading 400px before visible
			observer.observe(discoveryContainer);
		} else {
			// Fallback: load after a delay
			setTimeout(initContentDiscovery, 2000);
		}
	};
	
	// Use requestIdleCallback if available, otherwise setTimeout
	if ('requestIdleCallback' in window) {
		requestIdleCallback(deferredInit, { timeout: 3000 });
	} else {
		setTimeout(deferredInit, 100);
	}
});

// ============================================
// Sidebar: Random Post + Featured + Popular
// ============================================

function initSidebar() {
	initRandomPost();
	initTipLink();
	initNewsletterForm();
	initFeatured();
	
	// Check which mode we're in
	const popularDataEl = document.getElementById('popular-posts-data');
	const dynamicList = document.getElementById('popular-list-dynamic');
	
	if (popularDataEl) {
		// Static mode: JSON pool embedded, shuffle and render
		initPopularFromPool();
	} else if (dynamicList) {
		// Dev mode: fetch from API
		initPopularDev();
	} else {
		// No popular posts data - still need to init mobile sidebar
		initMobileSidebar();
	}
}

// Static mode: Render shuffled selection from embedded JSON pool
function initPopularFromPool() {
	const dataEl = document.getElementById('popular-posts-data');
	const listEl = document.getElementById('popular-list');
	if (!dataEl || !listEl) return;
	
	try {
		const pool = JSON.parse(dataEl.textContent);
		if (!pool || pool.length === 0) {
			removePopularSection();
			return;
		}
		
		renderPopularList(listEl, pool);
		
		// Now apply mobile sidebar logic
		initMobileSidebar();
		
	} catch (e) {
		console.error('Failed to parse popular posts data:', e);
	}
}

// Fisher-Yates shuffle
function shuffleArray(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}

// Popular is a ranking: pinned posts first, then by pageviews, as the server orders them
const POPULAR_COUNT = 10;

function renderPopularList(listEl, posts) {
	listEl.innerHTML = posts.slice(0, POPULAR_COUNT).map(post => {
		const title = escapeHtml(post.title || post.path);
		return `<li><a href="/p/${post.path}/">${title}</a></li>`;
	}).join('');
}

// Truncate text to max length
function truncateText(text, maxLength) {
	if (!text || text.length <= maxLength) return text;
	return text.substring(0, maxLength - 3) + '...';
}

// Mobile: Move sidebar after 5th post, limit visible popular posts
function initMobileSidebar() {
	// Only when sidebar is hidden (< 1420px)
	if (window.innerWidth >= 1420) return;
	
	const sidebar = document.getElementById('sidebar');
	const postsList = document.getElementById('posts');
	if (!sidebar || !postsList) return;
	
	// Limit visible popular posts to 5 on mobile (do this first, before positioning)
	limitPopularPosts(sidebar);
	
	// Try to position sidebar after 5th post
	const tryPositionSidebar = () => {
		const posts = Array.from(postsList.querySelectorAll('li.h-entry'));
		
		// Ideal: insert after 5th post
		if (posts.length >= 5 && posts[4]) {
			posts[4].after(sidebar);
			sidebar.classList.add('sidebar-inline-mobile');
			return true; // Success
		}
		return false; // Not enough posts yet
	};
	
	// Try immediately
	if (tryPositionSidebar()) return;
	
	// Not enough posts yet - watch for more posts via MutationObserver
	const observer = new MutationObserver((mutations) => {
		if (tryPositionSidebar()) {
			observer.disconnect(); // Stop watching once positioned
		}
	});
	
	observer.observe(postsList, { childList: true });
	
	// Fallback: if after 3 seconds we still don't have 5 posts, show after whatever we have
	setTimeout(() => {
		if (!sidebar.classList.contains('sidebar-inline-mobile')) {
			const posts = Array.from(postsList.querySelectorAll('li.h-entry'));
			if (posts.length > 0) {
				const insertAt = Math.min(4, posts.length - 1);
				posts[insertAt].after(sidebar);
				sidebar.classList.add('sidebar-inline-mobile');
			}
			observer.disconnect();
		}
	}, 3000);
}

// Helper: Limit popular posts to 5 with "Show more" button
function limitPopularPosts(sidebar) {
	const popularList = sidebar.querySelector('.sidebar-popular ul');
	if (!popularList) return;
	
	// Wait a bit for popular posts to load (they load async)
	const tryLimit = () => {
		const popularItems = popularList.querySelectorAll('li:not(.loading-placeholder)');
		if (popularItems.length <= 5) return false; // Not enough yet or already limited
		
		// Check if already limited
		if (sidebar.querySelector('.popular-show-more')) return true;
		
		// Hide posts 6+
		popularItems.forEach((item, i) => {
			if (i >= 5) item.classList.add('popular-hidden-mobile');
		});
		
		// Add "Show more" button
		const showMoreBtn = document.createElement('button');
		showMoreBtn.className = 'popular-show-more';
		showMoreBtn.textContent = 'Show more';
		showMoreBtn.onclick = () => {
			popularItems.forEach(item => item.classList.remove('popular-hidden-mobile'));
			showMoreBtn.remove();
		};
		popularList.after(showMoreBtn);
		return true;
	};
	
	// Try immediately
	if (tryLimit()) return;
	
	// Watch for popular posts to load
	const observer = new MutationObserver(() => {
		if (tryLimit()) {
			observer.disconnect();
		}
	});
	observer.observe(popularList, { childList: true });
	
	// Stop watching after 5 seconds
	setTimeout(() => observer.disconnect(), 5000);
}

// Random post button - uses lightweight posts-urls.json with caching
let cachedPostUrls = null;

function initRandomPost() {
	const randomBtns = document.querySelectorAll('#random-post-nav, #random-post-btn');
	if (randomBtns.length === 0) return;
	
	randomBtns.forEach(btn => {
		btn.addEventListener('click', async (e) => {
			e.preventDefault();
			await navigateToRandomPost();
		});
	});
}

async function navigateToRandomPost() {
	// Get site path prefix
	const siteElement = document.getElementById('site');
	let pathPrefix = '';
	if (siteElement && siteElement.dataset.sitePathPrefix) {
		pathPrefix = siteElement.dataset.sitePathPrefix.replace(/\/$/, '');
	}
	
	try {
		// Use cached URLs if available (instant on repeat clicks)
		if (!cachedPostUrls) {
			const response = await fetch(`${pathPrefix}/posts-urls.json`);
			if (!response.ok) {
				console.error('Could not load posts index');
				return;
			}
			cachedPostUrls = await response.json();
		}
		
		if (cachedPostUrls.length === 0) return;
		
		// Pick a random URL
		const randomUrl = cachedPostUrls[Math.floor(Math.random() * cachedPostUrls.length)];
		
		// Navigate to it
		window.location.href = randomUrl;
	} catch (e) {
		console.error('Random post navigation failed:', e);
	}
}

// Dev mode: Load Popular posts via API
function initPopularDev() {
	const dynamicList = document.getElementById('popular-list-dynamic');
	if (!dynamicList) return;
	
	// Fetch from analytics API
	fetch('/analytics/api/popular')
		.then(r => r.ok ? r.json() : null)
		.then(data => {
			if (!data || !data.posts || data.posts.length === 0) {
				removePopularSection();
				return;
			}
			
			renderPopularList(dynamicList, data.posts);
			
			// Now that posts are loaded, apply mobile sidebar logic
			initMobileSidebar();
		})
		.catch(e => {
			console.warn('Could not load popular posts:', e);
			removePopularSection();
		});
}

// ============================================
// Featured posts: sidebar tab (wide screens) + swipe strip (small screens)
// ============================================

// The newest featured posts from the last FEATURED_RECENT_DAYS lead (at most
// FEATURED_RECENT_MAX of them); everything else is shuffled per visit, weighted
// so a post's weight halves every FEATURED_HALF_LIFE_DAYS, never dropping below
// FEATURED_MIN_WEIGHT (otherwise multi-year-old posts all but disappear).
const FEATURED_RECENT_DAYS = 30;
const FEATURED_RECENT_MAX = 2;
const FEATURED_HALF_LIFE_DAYS = 365;
const FEATURED_MIN_WEIGHT = 0.3;
const FEATURED_SIDEBAR_COUNT = 8;
const FEATURED_STRIP_COUNT = 10;

function orderFeaturedPosts(pool) {
	const DAY = 24 * 60 * 60 * 1000;
	const now = Date.now();
	const cutoff = now - FEATURED_RECENT_DAYS * DAY;
	const isRecent = post => new Date(post.date).getTime() >= cutoff;
	const lead = pool.filter(isRecent).slice(0, FEATURED_RECENT_MAX);
	const rest = pool.filter(post => !lead.includes(post));
	return [...lead, ...weightedShuffle(rest, post => {
		const ageDays = Math.max(0, (now - new Date(post.date).getTime()) / DAY);
		return Math.max(FEATURED_MIN_WEIGHT, Math.pow(0.5, ageDays / FEATURED_HALF_LIFE_DAYS));
	})];
}

// Weighted random order (Efraimidis-Spirakis): higher weight, earlier on average
function weightedShuffle(items, weightOf) {
	return items
		.map(item => ({ item, key: Math.pow(Math.random(), 1 / Math.max(weightOf(item), 1e-6)) }))
		.sort((a, b) => b.key - a.key)
		.map(entry => entry.item);
}

// Sidebar column is shown from this width; below it the featured strip is used (see style.css)
const FEATURED_SIDEBAR_MQ = '(min-width: 1420px)';
const FEATURED_STRIP_EAGER = 2;

// eager: visible on first paint, so skip lazy-loading and ask for it early
function featuredImageHtml(post, eager = false) {
	if (!post.image) return '<span class="featured-placeholder"></span>';
	const loading = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
	// Prefer the small generated thumbnail; fall back to the original if it 404s
	if (post.thumb) {
		return `<img src="${escapeHtml(post.thumb)}" data-fallback="${escapeHtml(post.image)}" alt="" ${loading} decoding="async" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;delete this.dataset.fallback}">`;
	}
	return `<img src="${escapeHtml(post.image)}" alt="" ${loading} decoding="async">`;
}

function initFeatured() {
	const dataEl = document.getElementById('featured-posts-data');
	if (!dataEl) return;

	let pool;
	try {
		pool = JSON.parse(dataEl.textContent) || [];
	} catch (e) {
		console.error('Failed to parse featured posts data:', e);
		return;
	}

	if (pool.length === 0) {
		document.getElementById('featured-strip')?.remove();
		document.getElementById('sidebar-featured')?.remove();
		collapseSidebarTabs();
		return;
	}

	const ordered = orderFeaturedPosts(pool);
	renderFeaturedSidebar(ordered.slice(0, FEATURED_SIDEBAR_COUNT));
	renderFeaturedStrip(ordered.slice(0, FEATURED_STRIP_COUNT));
	initSidebarTabs();
}

function renderFeaturedSidebar(posts) {
	const listEl = document.getElementById('featured-list');
	if (!listEl) return;

	const visible = window.matchMedia(FEATURED_SIDEBAR_MQ).matches;
	listEl.innerHTML = posts.map(post => {
		const title = escapeHtml(post.title || post.path);
		return `<li class="featured-item">
			<a href="/p/${post.path}/">
				<span class="featured-thumb">${featuredImageHtml(post, visible)}</span>
				<span class="featured-title">${title}</span>
			</a>
		</li>`;
	}).join('');
}

function renderFeaturedStrip(posts) {
	const trackEl = document.getElementById('featured-strip-track');
	if (!trackEl) return;

	const visible = !window.matchMedia(FEATURED_SIDEBAR_MQ).matches;
	trackEl.innerHTML = posts.map((post, i) => {
		const title = escapeHtml(post.title || post.path);
		return `<a class="featured-card" href="/p/${post.path}/">
			<span class="featured-card-image">${featuredImageHtml(post, visible && i < FEATURED_STRIP_EAGER)}</span>
			<span class="featured-card-title">${title}</span>
		</a>`;
	}).join('');
}

function initSidebarTabs() {
	const tabs = document.querySelectorAll('#sidebar-lists .sidebar-tab');
	tabs.forEach(tab => {
		tab.addEventListener('click', () => {
			tabs.forEach(t => {
				const active = t === tab;
				t.classList.toggle('active', active);
				t.setAttribute('aria-selected', active ? 'true' : 'false');
				const pane = document.getElementById(t.dataset.pane);
				if (pane) pane.hidden = !active;
			});
		});
	});
}

function removePopularSection() {
	document.getElementById('sidebar-popular')?.remove();
	collapseSidebarTabs();
}

// With only one list left there is nothing to switch between
function collapseSidebarTabs() {
	const lists = document.getElementById('sidebar-lists');
	if (!lists || !lists.classList.contains('has-tabs')) return;
	const panes = lists.querySelectorAll('.sidebar-pane');
	if (panes.length > 1) return;

	lists.querySelector('.sidebar-tabs')?.remove();
	lists.classList.remove('has-tabs');
	panes.forEach(pane => { pane.hidden = false; });
}

// Initialize sidebar on DOM ready
document.addEventListener('DOMContentLoaded', initSidebar);

// ============================================
// Got a tip? link
// ============================================
function initTipLink() {
	const link = document.getElementById('tip-link');
	if (!link) return;

	// Address is assembled on click to deter scrapers
	link.addEventListener('click', (e) => {
		e.preventDefault();
		const address = ['tip', 'samim', 'io'].join('@').replace('@io', '.io');
		const subject = encodeURIComponent('Tip for samim.io');
		window.location.href = `mailto:${address}?subject=${subject}`;
	});
}

// ============================================
// Newsletter signup (Mailchimp)
// ============================================
// Rendered client-side so it can appear on already-built post pages without regenerating them.
// Both values come from Mailchimp's embedded form code: the <form action> URL and the
// name of the hidden anti-bot input (b_<u>_<id>).
const NEWSLETTER_FORM_ACTION = 'https://samim.us8.list-manage.com/subscribe/post?u=14d878e834dbbc4fa8bb8f1c7&id=3098b8e7bc&f_id=00a2c5e2f0';
const NEWSLETTER_FORM_HONEYPOT = 'b_14d878e834dbbc4fa8bb8f1c7_3098b8e7bc';

function newsletterHtml() {
	return `
		<h4 class="newsletter-label">Newsletter</h4>
		<p class="newsletter-pitch">No noise. Just signal. The best of samim, sent occasionally.</p>
		<form class="newsletter-form" action="${NEWSLETTER_FORM_ACTION}" method="post" target="_blank">
			<input type="email" name="EMAIL" class="newsletter-email" placeholder="Your email" autocomplete="email" aria-label="Email address" required>
			<div class="newsletter-honeypot" aria-hidden="true">
				<input type="text" name="${NEWSLETTER_FORM_HONEYPOT}" tabindex="-1" value="">
			</div>
			<button type="submit" class="newsletter-submit">Subscribe</button>
		</form>
		<p class="newsletter-status" role="status" hidden></p>
	`;
}

// Homepage sidebar has a [data-newsletter] slot; post pages get a box above "More in #tags"
function initNewsletterForm() {
	const discovery = document.getElementById('content-discovery');
	if (discovery) {
		const section = document.createElement('section');
		section.className = 'post-newsletter';
		section.setAttribute('data-newsletter', '');
		discovery.before(section);
	}

	document.querySelectorAll('[data-newsletter]').forEach(container => {
		container.innerHTML = newsletterHtml();
		wireNewsletterForm(container);
	});
}

// Submits through Mailchimp's JSONP endpoint so visitors stay on the page.
// If that fails, the form is submitted normally and opens Mailchimp's page.
function wireNewsletterForm(container) {
	const form = container.querySelector('.newsletter-form');
	const statusEl = container.querySelector('.newsletter-status');
	if (!form || !statusEl) return;

	const emailInput = form.querySelector('input[name="EMAIL"]');
	const submitBtn = form.querySelector('button[type="submit"]');

	const showStatus = (message, isError) => {
		statusEl.textContent = message;
		statusEl.classList.toggle('is-error', isError);
		statusEl.classList.remove('is-success');
		statusEl.hidden = false;
	};

	const showSuccess = (email) => {
		form.hidden = true;
		const pitch = container.querySelector('.newsletter-pitch');
		if (pitch) pitch.hidden = true;
		const title = document.createElement('strong');
		title.textContent = 'Almost done!';
		statusEl.replaceChildren(title, `We sent a confirmation link to ${email}. Click it to finish subscribing.`);
		statusEl.classList.remove('is-error');
		statusEl.classList.add('is-success');
		statusEl.hidden = false;
	};

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const email = emailInput.value.trim();
		if (!email || !emailInput.checkValidity()) {
			showStatus('Please enter a valid email address.', true);
			return;
		}

		const params = new URLSearchParams(new FormData(form));
		const callbackName = `mcCallback_${Date.now()}`;
		params.set('c', callbackName);
		const url = `${form.action.replace('/subscribe/post?', '/subscribe/post-json?')}&${params}`;

		const script = document.createElement('script');
		const cleanup = () => {
			clearTimeout(timeout);
			delete window[callbackName];
			script.remove();
			submitBtn.disabled = false;
		};
		const fallback = () => {
			cleanup();
			form.submit();
		};
		const timeout = setTimeout(fallback, 8000);

		window[callbackName] = (response) => {
			cleanup();
			if (response && response.result === 'success') {
				showSuccess(email);
				return;
			}
			// Mailchimp messages may contain HTML and an "0 - " style prefix
			const tmp = document.createElement('div');
			tmp.innerHTML = (response && response.msg) || '';
			const message = (tmp.textContent || 'Something went wrong. Please try again.').replace(/^\d+\s*-\s*/, '');
			showStatus(message, true);
		};

		script.src = url;
		script.onerror = fallback;
		submitBtn.disabled = true;
		statusEl.hidden = true;
		document.body.appendChild(script);
	});
}

// Tip form is initialized via initSidebar()

// ============================================
// Prompt blocks: copy the original Markdown source
// ============================================
document.addEventListener('click', (event) => {
	const button = event.target.closest('.prompt-copy');
	if (!button) return;
	const source = button.closest('.prompt-block')?.querySelector('.prompt-source');
	if (!source) return;
	const text = source.value;
	const done = (label) => {
		button.textContent = label;
		clearTimeout(button._resetTimer);
		button._resetTimer = setTimeout(() => { button.textContent = 'Copy'; }, 1600);
	};
	const fallback = () => {
		const temp = document.createElement('textarea');
		temp.value = text;
		temp.style.position = 'fixed';
		temp.style.opacity = '0';
		document.body.appendChild(temp);
		temp.select();
		let ok = false;
		try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
		temp.remove();
		done(ok ? 'Copied' : 'Copy failed');
	};
	if (navigator.clipboard && window.isSecureContext) {
		navigator.clipboard.writeText(text).then(() => done('Copied'), fallback);
	} else {
		fallback();
	}
});
