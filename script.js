/* ==========================================
   Aurora Estates Interactive 3D Orbit Script
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const ringContainer = document.getElementById('ring-container');
  const defaultPreview = document.getElementById('default-preview-state');
  const hoverPreview = document.getElementById('hover-preview-state');
  const previewTitle = document.getElementById('preview-title');
  const previewImage = document.getElementById('preview-image');
  const previewCategory = document.getElementById('preview-category');
  const previewLocation = document.getElementById('preview-location');
  const previewStatus = document.getElementById('preview-status');
  const previewPrice = document.getElementById('preview-price');
  const previewCtaWrapper = document.getElementById('preview-cta-wrapper');
  
  const filterBtn = document.getElementById('filter-btn');
  const filterOverlay = document.getElementById('filter-overlay');
  const filterCloseBtn = document.getElementById('filter-close-btn');
  const filterForm = document.getElementById('filter-form');
  const filterApplyBtn = document.getElementById('filter-apply-btn');
  const filterResetBtn = document.getElementById('filter-reset-btn');
  
  const gridToggleBtn = document.getElementById('grid-toggle-btn');
  const heroSection = document.getElementById('hero-view');
  const gridSection = document.getElementById('grid-view');
  const gridContainer = document.getElementById('properties-grid-container');
  const gridActiveFilters = document.getElementById('grid-active-filters-summary');
  
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  
  const customCursor = document.getElementById('custom-cursor');
  const customCursorRing = document.getElementById('custom-cursor-ring');

  // --- Configuration & State Variables ---
  const properties = window.properties || [];
  let filteredProperties = [...properties];
  let renderedPanels = [];
  
  // Total panel count in the DOM
  let totalPanelsCount = getOptimalPanelCount();
  
  // Physics & Animation States
  let rotationOffset = 0;
  let targetRotationOffset = 0;
  let baseRotationOffset = 0; // Reference point at start of drag
  let rotationVelocity = 0;
  let tiltY = 0;
  let targetTiltY = 0;
  
  // Ellipse Radius Variables
  let radiusX = 680;
  let radiusY = 160;
  let centerX = 0;
  let centerY = 0;
  
  // Interaction States
  let isDragging = false;
  let dragStartX = 0;
  let dragStartOffset = 0;
  let lastMouseX = 0;
  let lastMouseTime = 0;
  
  // Selection States
  let activeProperty = null;   // Locked property on click
  let hoveredIndex = null;     // Index of hovered panel
  
  // Filter States
  let activeFilters = {
    categories: [],
    locations: [],
    budget: 'all',
    statuses: []
  };

  // --- Custom Cursor Logic ---
  if (window.matchMedia('(pointer: fine)').matches) {
    document.body.classList.add('custom-cursor-active');
    
    document.addEventListener('mousemove', (e) => {
      customCursor.style.left = `${e.clientX}px`;
      customCursor.style.top = `${e.clientY}px`;
      
      // Delay the outer ring follower slightly for organic feel
      setTimeout(() => {
        customCursorRing.style.left = `${e.clientX}px`;
        customCursorRing.style.top = `${e.clientY}px`;
      }, 50);
    });

    const addHoverEffect = () => {
      customCursor.classList.add('hover');
      customCursorRing.classList.add('hover');
    };

    const removeHoverEffect = () => {
      customCursor.classList.remove('hover');
      customCursorRing.classList.remove('hover');
    };

    // Add cursor hover events to interactive elements
    const updateCursorListeners = () => {
      const interactives = document.querySelectorAll('button, a, .ring-panel, input, label');
      interactives.forEach(el => {
        el.removeEventListener('mouseenter', addHoverEffect);
        el.removeEventListener('mouseleave', removeHoverEffect);
        el.addEventListener('mouseenter', addHoverEffect);
        el.addEventListener('mouseleave', removeHoverEffect);
      });
    };
    
    // Initial binding
    updateCursorListeners();
    // Observe DOM changes to re-bind
    const observer = new MutationObserver(updateCursorListeners);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // --- Mobile Hamburger Menu ---
  hamburgerBtn.addEventListener('click', () => {
    const isOpen = hamburgerBtn.classList.toggle('active');
    hamburgerBtn.setAttribute('aria-expanded', isOpen);
    mobileDrawer.classList.toggle('open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', !isOpen);
  });

  // --- Responsive Setup ---
  function getOptimalPanelCount() {
    const w = window.innerWidth;
    if (w < 480) return 70;
    if (w < 768) return 100;
    return 140; // Desktop default
  }

  function updateLayoutDimensions() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    totalPanelsCount = getOptimalPanelCount();
    
    if (w < 480) {
      radiusX = w * 0.78;
      radiusY = h * 0.12;
    } else if (w < 768) {
      radiusX = w * 0.74;
      radiusY = h * 0.14;
    } else if (w < 1024) {
      radiusX = w * 0.70;
      radiusY = h * 0.16;
    } else {
      radiusX = Math.min(w * 0.45, 740);
      radiusY = Math.min(h * 0.22, 190);
    }
  }

  window.addEventListener('resize', () => {
    updateLayoutDimensions();
    initRingPanels();
  });
  
  updateLayoutDimensions();

  // --- Render 3D Ring Panels ---
  function initRingPanels() {
    ringContainer.innerHTML = '';
    renderedPanels = [];
    
    if (filteredProperties.length === 0) {
      ringContainer.innerHTML = `<div style="text-align:center; color:var(--muted-text); font-weight:700; width:100%; position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);">NO PROPERTIES MATCH THE SELECTED FILTERS</div>`;
      return;
    }
    
    for (let i = 0; i < totalPanelsCount; i++) {
      // Loop the properties array if it is smaller than our panel count
      const propIndex = i % filteredProperties.length;
      const property = filteredProperties[propIndex];
      
      const panel = document.createElement('div');
      panel.className = 'ring-panel';
      panel.setAttribute('role', 'button');
      panel.setAttribute('aria-label', `View ${property.title}`);
      
      // Store index and property reference on the node
      panel.dataset.index = i;
      panel.dataset.propId = property.id;
      
      const img = document.createElement('img');
      img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="42" height="112" viewBox="0 0 42 112"><rect width="42" height="112" fill="%23eeeeee"/></svg>';
      img.alt = property.title;
      img.loading = 'lazy';
      
      panel.appendChild(img);
      ringContainer.appendChild(panel);
      
      renderedPanels.push({
        element: panel,
        imgElement: img,
        property: property,
        imageLoaded: false
      });
      
      // Hover Interactions
      panel.addEventListener('mouseenter', () => {
        hoveredIndex = i;
        if (!activeProperty) {
          updateCenterPreview(property, false);
        }
      });
      
      panel.addEventListener('mouseleave', () => {
        if (hoveredIndex === i) {
          hoveredIndex = null;
        }
        if (!activeProperty) {
          restoreDefaultCenter();
        }
      });
      
      // Click Lock Interaction
      panel.addEventListener('click', (e) => {
        e.stopPropagation();
        lockProperty(property, i);
      });
    }
  }

  // --- 3D Elliptical Math Loop ---
  function updateRingAnimation() {
    if (filteredProperties.length === 0) {
      requestAnimationFrame(updateRingAnimation);
      return;
    }

    // Auto rotation (subtle float by default)
    if (!isDragging) {
      targetRotationOffset += 0.0004; // Extremely slow auto rotation
      
      // Damp dragging velocity inertia
      rotationVelocity *= 0.94;
      targetRotationOffset += rotationVelocity;
    }
    
    // Smooth interpolations (lerps)
    rotationOffset += (targetRotationOffset - rotationOffset) * 0.1;
    tiltY += (targetTiltY - tiltY) * 0.08;
    
    const currentRadiusY = radiusY + (tiltY * 35); // Mouse tilt influences Y height of ellipse
    
    renderedPanels.forEach((panel, i) => {
      // Calculate angle around the horizontal ellipse
      const angle = (i / totalPanelsCount) * Math.PI * 2 + rotationOffset;
      
      // Project X and Y positions
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * currentRadiusY;
      
      // Depth calculation: sin(angle) ranges from -1 (back of ring) to 1 (front of ring)
      const zDepth = Math.sin(angle);
      const normalizedZ = (zDepth + 1) / 2; // 0 to 1
      
      // Visual adjustments based on depth
      let scale = 0.48 + normalizedZ * 0.58; // 0.48 to 1.06
      const opacity = 0.22 + normalizedZ * 0.78; // 0.22 to 1.0
      const blurVal = (1 - normalizedZ) * 1.5; // Up to 1.5px blur in back
      const zIndex = Math.round(10 + normalizedZ * 150); // Deep layering
      const brightness = 40 + normalizedZ * 60; // Fades to 40% brightness in back
      
      // Subtly rotate cards to angle towards center
      // At front (cos = 0) they face front. At sides (cos = 1 / -1) they turn.
      const rotateY = -Math.cos(angle) * 32;
      
      // Scale hovered card slightly larger
      if (hoveredIndex === i) {
        scale *= 1.15;
      }
      
      // Apply transforms and styles
      panel.element.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) scale(${scale}) rotateY(${rotateY}deg)`;
      panel.element.style.opacity = opacity;
      panel.element.style.filter = `blur(${blurVal}px) brightness(${brightness}%)`;
      panel.element.style.zIndex = zIndex;
      
      // Lazy load thumbnail image when panel is in the front half (closer to view)
      if (normalizedZ > 0.35 && !panel.imageLoaded) {
        panel.imgElement.src = panel.property.thumbnail;
        panel.imageLoaded = true;
      }
      
      // Toggle active visual highlight state
      if (activeProperty && activeProperty.id === panel.property.id) {
        panel.element.classList.add('active-panel');
      } else {
        panel.element.classList.remove('active-panel');
      }
    });
    
    requestAnimationFrame(updateRingAnimation);
  }

  // --- Mouse Move Parallax ---
  window.addEventListener('mousemove', (e) => {
    // Parallax logic based on mouse coordinates relative to window center
    const xPct = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const yPct = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    
    targetTiltY = -yPct; // Tilts ellipse vertical profile
    
    if (!isDragging) {
      // Subtle rotation shift based on horizontal mouse movement
      targetRotationOffset = baseRotationOffset + (xPct * 0.12);
    }
  });

  // --- Click & Drag Support (with Inertia) ---
  const initDragEvents = () => {
    ringContainer.addEventListener('mousedown', (e) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartOffset = targetRotationOffset;
      lastMouseX = e.clientX;
      lastMouseTime = performance.now();
      rotationVelocity = 0;
      
      // Prevent browser text selection while dragging
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const dx = e.clientX - dragStartX;
      // Convert drag pixel delta to radial orbit angle offset
      const angleDelta = (dx / window.innerWidth) * Math.PI * 1.6;
      targetRotationOffset = dragStartOffset + angleDelta;
      
      // Calculate velocity for throw momentum on release
      const now = performance.now();
      const dt = now - lastMouseTime;
      if (dt > 0) {
        // Delta movement normalized over time
        rotationVelocity = ((e.clientX - lastMouseX) / window.innerWidth) * Math.PI * 0.3;
        lastMouseX = e.clientX;
        lastMouseTime = now;
      }
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      baseRotationOffset = targetRotationOffset;
    });

    // Mobile touch equivalents
    ringContainer.addEventListener('touchstart', (e) => {
      isDragging = true;
      const touch = e.touches[0];
      dragStartX = touch.clientX;
      dragStartOffset = targetRotationOffset;
      lastMouseX = touch.clientX;
      lastMouseTime = performance.now();
      rotationVelocity = 0;
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartX;
      const angleDelta = (dx / window.innerWidth) * Math.PI * 1.6;
      targetRotationOffset = dragStartOffset + angleDelta;
      
      const now = performance.now();
      const dt = now - lastMouseTime;
      if (dt > 0) {
        rotationVelocity = ((touch.clientX - lastMouseX) / window.innerWidth) * Math.PI * 0.3;
        lastMouseX = touch.clientX;
        lastMouseTime = now;
      }
    });

    window.addEventListener('touchend', () => {
      if (!isDragging) return;
      isDragging = false;
      baseRotationOffset = targetRotationOffset;
    });
  };

  initDragEvents();

  // --- Center Preview Panel Handlers ---
  function updateCenterPreview(property, isLocked = false) {
    if (!property) return;
    
    // Crossfade: hide current state briefly, update, show
    hoverPreview.style.opacity = 0;
    
    setTimeout(() => {
      previewTitle.textContent = property.title;
      previewCategory.textContent = property.category;
      previewLocation.textContent = property.location;
      previewStatus.textContent = property.status;
      previewPrice.textContent = property.priceRange;
      
      // Update image
      previewImage.classList.remove('loaded');
      previewImage.src = property.image;
      previewImage.onload = () => {
        previewImage.classList.add('loaded');
      };
      
      // Update CTA
      if (isLocked) {
        previewCtaWrapper.classList.add('visible');
      } else {
        previewCtaWrapper.classList.remove('visible');
      }
      
      defaultPreview.classList.remove('active');
      hoverPreview.classList.add('active');
      hoverPreview.style.opacity = 1;
    }, 150);
  }

  function restoreDefaultCenter() {
    hoverPreview.classList.remove('active');
    defaultPreview.classList.add('active');
  }

  function lockProperty(property, panelIndex) {
    // If clicking already locked property, unlock it
    if (activeProperty && activeProperty.id === property.id) {
      activeProperty = null;
      previewCtaWrapper.classList.remove('visible');
      restoreDefaultCenter();
      return;
    }
    
    activeProperty = property;
    updateCenterPreview(property, true);
    
    // Rotate ring to move clicked card to the front (angle = Math.PI / 2)
    // Formula: (index / total) * 2PI + rotationOffset = PI/2
    // => rotationOffset = PI/2 - (index/total) * 2PI
    const targetOffset = Math.PI / 2 - (panelIndex / totalPanelsCount) * Math.PI * 2;
    
    // Calculate shortest angular distance to prevent wild spinning
    const currentOffset = targetRotationOffset;
    const diff = targetOffset - currentOffset;
    
    // Map diff to [-PI, PI] range
    const normalizedDiff = Math.atan2(Math.sin(diff), Math.cos(diff));
    
    targetRotationOffset = currentOffset + normalizedDiff;
    baseRotationOffset = targetRotationOffset;
  }

  // --- Sidebar Category Button Click ---
  const categoryLabels = document.querySelectorAll('.category-label');
  categoryLabels.forEach(label => {
    label.addEventListener('click', () => {
      const catName = label.dataset.category;
      
      // Toggle category active state
      const isActive = label.classList.toggle('active');
      
      if (isActive) {
        // Deactivate others
        categoryLabels.forEach(l => {
          if (l !== label) l.classList.remove('active');
        });
        activeFilters.categories = [catName];
      } else {
        activeFilters.categories = [];
      }
      
      applyActiveFilters();
    });
  });

  // --- Filter Overlay Handlers ---
  filterBtn.addEventListener('click', () => {
    // Populate form with current filters
    syncFiltersToForm();
    filterOverlay.classList.add('open');
    filterOverlay.setAttribute('aria-hidden', false);
  });
  
  filterCloseBtn.addEventListener('click', () => {
    filterOverlay.classList.remove('open');
    filterOverlay.setAttribute('aria-hidden', true);
  });
  
  // Close overlay on Esc
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filterOverlay.classList.contains('open')) {
      filterOverlay.classList.remove('open');
      filterOverlay.setAttribute('aria-hidden', true);
    }
  });

  function syncFiltersToForm() {
    // Checkboxes for Categories
    const catInputs = filterForm.querySelectorAll('input[name="category"]');
    catInputs.forEach(input => {
      input.checked = activeFilters.categories.includes(input.value);
    });
    
    // Checkboxes for Locations
    const locInputs = filterForm.querySelectorAll('input[name="location"]');
    locInputs.forEach(input => {
      input.checked = activeFilters.locations.includes(input.value);
    });
    
    // Radios for Budget
    const budgetInput = filterForm.querySelector(`input[name="budget"][value="${activeFilters.budget}"]`);
    if (budgetInput) budgetInput.checked = true;
    
    // Checkboxes for Status
    const statusInputs = filterForm.querySelectorAll('input[name="status"]');
    statusInputs.forEach(input => {
      input.checked = activeFilters.statuses.includes(input.value);
    });
  }

  filterResetBtn.addEventListener('click', () => {
    filterForm.reset();
    activeFilters = {
      categories: [],
      locations: [],
      budget: 'all',
      statuses: []
    };
    
    // Reset category labels active highlight state
    categoryLabels.forEach(l => l.classList.remove('active'));
    
    applyActiveFilters();
    filterOverlay.classList.remove('open');
  });

  filterApplyBtn.addEventListener('click', () => {
    // Collect values from Form
    const selectedCats = Array.from(filterForm.querySelectorAll('input[name="category"]:checked')).map(i => i.value);
    const selectedLocs = Array.from(filterForm.querySelectorAll('input[name="location"]:checked')).map(i => i.value);
    const selectedBudget = filterForm.querySelector('input[name="budget"]:checked').value;
    const selectedStatuses = Array.from(filterForm.querySelectorAll('input[name="status"]:checked')).map(i => i.value);
    
    activeFilters = {
      categories: selectedCats,
      locations: selectedLocs,
      budget: selectedBudget,
      statuses: selectedStatuses
    };
    
    // Sync category sidebar buttons highlights
    categoryLabels.forEach(label => {
      const catName = label.dataset.category;
      if (selectedCats.length === 1 && selectedCats.includes(catName)) {
        label.classList.add('active');
      } else {
        label.classList.remove('active');
      }
    });
    
    applyActiveFilters();
    filterOverlay.classList.remove('open');
  });

  function applyActiveFilters() {
    filteredProperties = properties.filter(prop => {
      // 1. Filter Category
      if (activeFilters.categories.length > 0 && !activeFilters.categories.includes(prop.category)) {
        return false;
      }
      
      // 2. Filter Location
      if (activeFilters.locations.length > 0 && !activeFilters.locations.includes(prop.location)) {
        return false;
      }
      
      // 3. Filter Status
      if (activeFilters.statuses.length > 0 && !activeFilters.statuses.includes(prop.status)) {
        return false;
      }
      
      // 4. Filter Budget range
      // Extract numeric average from price string like "$2.5M - $4.0M"
      const match = prop.priceRange.match(/\$([\d.]+)\w*\s*-\s*\$([\d.]+)\w*/);
      if (match && activeFilters.budget !== 'all') {
        const minVal = parseFloat(match[1]);
        const maxVal = parseFloat(match[2]);
        const avgVal = (minVal + maxVal) / 2;
        
        if (activeFilters.budget === 'under-4' && avgVal >= 4.0) return false;
        if (activeFilters.budget === '4-7' && (avgVal < 4.0 || avgVal > 7.0)) return false;
        if (activeFilters.budget === 'above-7' && avgVal <= 7.0) return false;
      }
      
      return true;
    });
    
    // Reset active locked selection since list changed
    activeProperty = null;
    restoreDefaultCenter();
    
    // Re-initialize layouts
    initRingPanels();
    renderGridView();
    updateGridActiveFiltersUI();
  }

  // --- Editorial Grid View Handlers ---
  gridToggleBtn.addEventListener('click', () => {
    const isRingActive = gridSection.classList.contains('hidden');
    
    if (isRingActive) {
      // Switch to Grid View
      heroSection.style.opacity = 0;
      setTimeout(() => {
        heroSection.classList.add('hidden');
        gridSection.classList.remove('hidden');
        gridSection.style.opacity = 1;
      }, 300);
      
      gridToggleBtn.innerHTML = `Ring view <span class="accent-plus">+</span>`;
      gridToggleBtn.setAttribute('aria-label', 'Switch to 3D ring view');
      
      renderGridView();
    } else {
      // Switch to 3D Ring Gallery
      gridSection.style.opacity = 0;
      setTimeout(() => {
        gridSection.classList.add('hidden');
        heroSection.classList.remove('hidden');
        heroSection.style.opacity = 1;
        
        // Refresh dimensions & cards
        updateLayoutDimensions();
        initRingPanels();
      }, 300);
      
      gridToggleBtn.innerHTML = `Grid view <span class="accent-plus">+</span>`;
      gridToggleBtn.setAttribute('aria-label', 'Switch to grid view');
    }
  });

  function renderGridView() {
    gridContainer.innerHTML = '';
    
    if (filteredProperties.length === 0) {
      gridContainer.innerHTML = `<div style="text-align:center; color:var(--muted-text); font-weight:700; grid-column: 1/-1; padding: 48px 0;">NO PROPERTIES MATCH THE SELECTED FILTERS</div>`;
      return;
    }
    
    filteredProperties.forEach(prop => {
      const card = document.createElement('article');
      card.className = 'grid-card';
      
      card.innerHTML = `
        <div>
          <div class="grid-card-media">
            <div class="corner-square-motif top-left"></div>
            <img src="${prop.image}" alt="${prop.title}" loading="lazy">
          </div>
          <div class="grid-card-meta-top">
            <span class="grid-card-status">${prop.status}</span>
            <span class="grid-card-category">${prop.category}</span>
          </div>
          <h3 class="grid-card-title">${prop.title}</h3>
          <p class="grid-card-location">${prop.location}</p>
        </div>
        <div class="grid-card-footer">
          <span class="grid-card-price">${prop.priceRange}</span>
          <a href="#" class="grid-card-cta">Explore <span class="accent-plus">+</span></a>
        </div>
      `;
      
      gridContainer.appendChild(card);
    });
  }

  function updateGridActiveFiltersUI() {
    gridActiveFilters.innerHTML = '';
    
    const categoriesList = activeFilters.categories;
    const locationsList = activeFilters.locations;
    const budgetVal = activeFilters.budget;
    const statusesList = activeFilters.statuses;
    
    const addFilterPill = (label, type, value) => {
      const pill = document.createElement('span');
      pill.className = 'filter-pill';
      pill.innerHTML = `${label} <button type="button" data-type="${type}" data-value="${value}">✕</button>`;
      
      pill.querySelector('button').addEventListener('click', (e) => {
        const filterType = e.target.dataset.type;
        const filterVal = e.target.dataset.value;
        
        if (filterType === 'category') {
          activeFilters.categories = activeFilters.categories.filter(c => c !== filterVal);
        } else if (filterType === 'location') {
          activeFilters.locations = activeFilters.locations.filter(l => l !== filterVal);
        } else if (filterType === 'status') {
          activeFilters.statuses = activeFilters.statuses.filter(s => s !== filterVal);
        } else if (filterType === 'budget') {
          activeFilters.budget = 'all';
        }
        
        // Update sidebar highlight
        if (filterType === 'category') {
          categoryLabels.forEach(l => {
            if (l.dataset.category === filterVal) l.classList.remove('active');
          });
        }
        
        applyActiveFilters();
      });
      
      gridActiveFilters.appendChild(pill);
    };
    
    categoriesList.forEach(c => addFilterPill(c, 'category', c));
    locationsList.forEach(l => addFilterPill(l, 'location', l));
    statusesList.forEach(s => addFilterPill(s, 'status', s));
    
    if (budgetVal !== 'all') {
      let bLabel = 'All Budgets';
      if (budgetVal === 'under-4') bLabel = 'Under $4.0M';
      if (budgetVal === '4-7') bLabel = '$4.0M - $7.0M';
      if (budgetVal === 'above-7') bLabel = 'Above $7.0M';
      addFilterPill(bLabel, 'budget', budgetVal);
    }
  }

  // --- Keyboard Accessibility ---
  ringContainer.addEventListener('keydown', (e) => {
    if (filteredProperties.length === 0) return;
    
    // Left / Right arrow navigation around the ring
    if (e.key === 'ArrowRight') {
      targetRotationOffset -= (Math.PI * 2 / totalPanelsCount);
      baseRotationOffset = targetRotationOffset;
    } else if (e.key === 'ArrowLeft') {
      targetRotationOffset += (Math.PI * 2 / totalPanelsCount);
      baseRotationOffset = targetRotationOffset;
    } else if (e.key === 'Enter' || e.key === ' ') {
      // Find the card closest to the front (where angle matches Math.PI / 2)
      // and lock it
      let closestIdx = 0;
      let minDiff = Infinity;
      
      for (let i = 0; i < totalPanelsCount; i++) {
        const angle = (i / totalPanelsCount) * Math.PI * 2 + rotationOffset;
        const normalizedZ = (Math.sin(angle) + 1) / 2;
        const diff = 1 - normalizedZ; // Closer to front = closer to 1 = smaller diff
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = i;
        }
      }
      
      const panelData = renderedPanels[closestIdx];
      if (panelData) {
        lockProperty(panelData.property, closestIdx);
      }
    }
  });

  // --- Startup Execution ---
  initRingPanels();
  updateRingAnimation();
});
