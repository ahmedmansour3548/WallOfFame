let isDrawerOpen = false;
let imageSize = 100; // Image size in pixels

function toggleDrawer(event) {
    event.stopPropagation();

    const drawerContainer = document.getElementById('drawerContainer');
    const backdrop = document.getElementById('backdrop');
    isDrawerOpen = drawerContainer.classList.contains('open');
    
    if (isDrawerOpen) {
        drawerContainer.classList.remove('open');
        drawerContainer.classList.add('close');
        backdrop.style.display = 'none';
    } else {
        drawerContainer.classList.remove('close');
        drawerContainer.classList.add('open');
        backdrop.style.display = 'block';
    }
}

function handleBackgroundClick(event) {
    const drawer = document.getElementById('drawerContainer');
    if (drawer.classList.contains('open')) {
        drawerContainer.classList.remove('open');
        drawerContainer.classList.add('close');
        backdrop.style.display = 'none';
    }
}


function calculateImages() {
    const isMobile = window.innerWidth <= 600;
    const numImages = isMobile ? 5: 15; // Fewer images on mobile

    return Array.from({ length: numImages }, (_, i) => ({
        id: i,
        left: Math.random() * (window.innerWidth - imageSize),  // Ensure fully inside horizontally
        top: Math.random() * (window.innerHeight - imageSize),  // Ensure fully inside vertically
        speedX:  isMobile ? 2 : 10,                                            // Horizontal speed
        speedY: Math.random() * 2 + 1,                          // Vertical speed
        directionX: Math.random() > 0.5 ? 1 : -1,               // Horizontal direction
        directionY: Math.random() > 0.5 ? 1 : -1,               // Vertical direction
        opacity: Math.random() * 0.5,                           // Opacity
    }));
}

function animateImages(images) {
    images.forEach((image) => {
        // Reverse direction if hitting edges
        if (image.left <= 0 || image.left >= window.innerWidth - imageSize) image.directionX *= -1;

        if (image.top <= 0 || image.top >= window.innerHeight - imageSize) image.directionY *= -1;
        
        // Update positions
        image.left += image.speedX * image.directionX;
        image.top += image.speedY * image.directionY;

        console.log(image.directionX);
        // Update the DOM element
        const imgElement = document.getElementById(`image-${image.id}`);
        if (imgElement) {
            imgElement.style.left = `${image.left}px`;
            imgElement.style.top = `${image.top}px`;
        }
    });
}

function setImages(images) {
    const backgroundImagesContainer = document.getElementById('backgroundImages');
    backgroundImagesContainer.innerHTML = '';

    images.forEach((image) => {
        const imgElement = document.createElement('img');
        imgElement.src = './images/VARLAB_Logo_Outline.png';
        imgElement.className = 'background-image';
        imgElement.id = `image-${image.id}`;
        imgElement.style.position = 'absolute';
        imgElement.style.left = `${image.left}px`;
        imgElement.style.top = `${image.top}px`;
        imgElement.style.opacity = image.opacity;
        imgElement.style.width = `${imageSize}px`; // Fixed image width
        imgElement.style.height = `${imageSize}px`; // Fixed image height
        imgElement.style.zIndex = -1;
        backgroundImagesContainer.appendChild(imgElement);
    });
}

let images = calculateImages();
setImages(images);

function updateAnimation() {
    animateImages(images);
    requestAnimationFrame(updateAnimation);
}

updateAnimation();

window.addEventListener('resize', () => {
    images = calculateImages();
    setImages(images);
});
